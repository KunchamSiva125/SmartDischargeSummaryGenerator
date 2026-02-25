import socket
import sys

def check_rds_connectivity(host, port):
    print(f"Testing TCP connection to {host}:{port}...")
    try:
        # Resolve hostname
        ip = socket.gethostbyname(host)
        print(f"Resolved {host} to {ip}")
        
        # Try to connect
        with socket.create_connection((host, port), timeout=10) as sock:
            print(f"Successfully connected to {host}:{port}")
            return True
    except socket.gaierror:
        print(f"Error: Could not resolve hostname {host}")
    except socket.timeout:
        print(f"Error: Connection to {host}:{port} timed out")
    except ConnectionRefusedError:
        print(f"Error: Connection to {host}:{port} refused (is the port correct?)")
    except Exception as e:
        print(f"Error: {e}")
    return False

if __name__ == "__main__":
    host = "database-1.cvweouuqyd4w.ap-south-2.rds.amazonaws.com"
    port = 5432
    check_rds_connectivity(host, port)
