import socket
import sys

def check_rds_connectivity(host, port):
    print(f"Testing TCP connection to {host}:{port}...", flush=True)
    try:
        # Resolve hostname
        print(f"Resolving hostname {host}...", flush=True)
        ip = socket.gethostbyname(host)
        print(f"Resolved {host} to {ip}", flush=True)
        
        # Try to connect
        print(f"Attempting to connect to {ip}:{port} with 10s timeout...", flush=True)
        with socket.create_connection((host, port), timeout=10) as sock:
            print(f"SUCCESS: Successfully connected to {host}:{port}", flush=True)
            return True
    except socket.gaierror:
        print(f"ERROR: Could not resolve hostname {host}", flush=True)
    except socket.timeout:
        print(f"ERROR: Connection to {host}:{port} timed out. This likely means the Security Group or 'Public Access' setting is blocking the connection.", flush=True)
    except ConnectionRefusedError:
        print(f"ERROR: Connection to {host}:{port} refused. This usually means the RDS instance is down or the port is wrong.", flush=True)
    except Exception as e:
        print(f"ERROR: {type(e).__name__}: {e}", flush=True)
    return False

if __name__ == "__main__":
    host = "database-1.cvweouuqyd4w.ap-south-2.rds.amazonaws.com"
    port = 5432
    check_rds_connectivity(host, port)
