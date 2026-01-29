
import os
import base64
from typing import Optional
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.hkdf import HKDF
from cryptography.hazmat.primitives import hashes
from app.core.config import settings

class OrganizationVault:
    """
    High-Fidelity Secure Token Vault for Nawa Pro.
    Implements AES-256-GCM encryption with per-tenant key derivation.
    """

    @staticmethod
    def _derive_org_key(org_id: str) -> bytes:
        """
        Derives a unique 256-bit encryption key for the specific organization
        using the Master Secret as the input key material and Org ID as context.
        This ensures Org A cannot decrypt Org B's data even if they accessed the DB.
        """
        if not settings.SECRET_KEY:
            raise ValueError("Critical Security Error: SECRET_KEY is missing from configuration.")

        hkdf = HKDF(
            algorithm=hashes.SHA256(),
            length=32, # 32 bytes = 256 bits for AES-256
            salt=None, # Optional, but we could use a system-wide salt
            info=org_id.encode('utf-8'), # Context binding
        )
        return hkdf.derive(settings.SECRET_KEY.encode('utf-8'))

    @classmethod
    def encrypt(cls, org_id: str, plaintext: str) -> str:
        """
        Encrypts a secrets using AES-256-GCM.
        Returns format: version|nonce|ciphertext (base64 encoded)
        """
        if not plaintext:
            return None
            
        key = cls._derive_org_key(org_id)
        aesgcm = AESGCM(key)
        
        # 12-byte nonce (standard for GCM)
        nonce = os.urandom(12)
        
        # Encrypt
        ciphertext = aesgcm.encrypt(nonce, plaintext.encode('utf-8'), None)
        
        # Pack: nonce + ciphertext
        combined = nonce + ciphertext
        
        # Encode to Base64 for storage
        return base64.b64encode(combined).decode('utf-8')

    @classmethod
    def decrypt(cls, org_id: str, encrypted_payload: str) -> str:
        """
        Decrypts a payload using the organization-specific derived key.
        """
        if not encrypted_payload:
            return None

        try:
            key = cls._derive_org_key(org_id)
            aesgcm = AESGCM(key)
            
            raw_data = base64.b64decode(encrypted_payload)
            
            # Unpack
            nonce = raw_data[:12]
            ciphertext = raw_data[12:]
            
            plaintext_bytes = aesgcm.decrypt(nonce, ciphertext, None)
            return plaintext_bytes.decode('utf-8')
        except Exception as e:
            # Log security alert here?
            print(f"SECURITY ALERT: Decryption failed for Org {org_id}. Integrity check failed.")
            raise ValueError("Decryption failed. Token may be corrupted or key mismatch.")
