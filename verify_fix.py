import json
import urllib.request
import urllib.error
import sys

BASE_URL = "http://localhost:8000"

def make_request(url, method="GET", data=None):
    req = urllib.request.Request(url, method=method)
    req.add_header('Content-Type', 'application/json')
    
    if data:
        jsondata = json.dumps(data).encode('utf-8')
        req.add_header('Content-Length', len(jsondata))
        
    try:
        response = urllib.request.urlopen(req, data=jsondata if data else None)
        return json.loads(response.read())
    except urllib.error.HTTPError as e:
        print(f"HTTP Error: {e.code}")
        print(e.read().decode())
        return None
    except Exception as e:
        print(f"Error: {e}")
        return None

def run_test():
    print("1. Seeding Data...")
    make_request(f"{BASE_URL}/orders/seed", method="POST")

    print("\n2. Fetching Orders...")
    orders = make_request(f"{BASE_URL}/orders/")
    
    if not orders:
        print("Failed to get orders or no orders found.")
        sys.exit(1)
    
    print(f"Found {len(orders)} orders.")
    
    pending_order = next((o for o in orders if o["status"] == "pending"), None)
    
    if not pending_order:
        print("No pending orders found to test approval.")
        sys.exit(0)
        
    print(f"\n3. Attempting to Approve Order ID: {pending_order['_id']}")
    print(f"   Current Status: {pending_order['status']}")
    
    url = f"{BASE_URL}/orders/{pending_order['_id']}/status"
    payload = {"status": "approved"}
    
    updated_order = make_request(url, method="PUT", data=payload)
    
    if updated_order:
        print(f"   Success! New Status: {updated_order['status']}")
        if updated_order['status'] == 'approved':
            print("   VERIFICATION PASSED: Order was successfully approved.")
        else:
            print("   VERIFICATION FAILED: Status did not update correctly.")
    else:
        print("   FAILED to update order.")

if __name__ == "__main__":
    run_test()
