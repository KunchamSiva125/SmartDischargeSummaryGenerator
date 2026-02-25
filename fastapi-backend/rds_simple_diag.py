import socket
import urllib.request
import sys

def diag():
    print("Checking Public IP...", flush=True)
    try:
        with urllib.request.urlopen("https://checkip.amazonaws.com") as f:
            ip = f.read().decode().strip()
            print(f"Public IP: {ip}", flush=True)
    except Exception as e:
        print(f"IP Check Error: {e}", flush=True)

    host = "database-1.cvweouuqyd4w.ap-south-2.rds.amazonaws.com"
    print(f"Resolving {host}...", flush=True)
    try:
        ip = socket.gethostbyname(host)
        print(f"Resolved to: {ip}", flush=True)
    except Exception as e:
        print(f"Resolution Error: {e}", flush=True)

    print(f"Connecting to {host}:5432...", flush=True)
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        s.settimeout(10)
        s.connect((host, 5432))
        print("SUCCESS: Connected to RDS!", flush=True)
        s.close()
    except Exception as e:
        print(f"CONNECTION ERROR: {e}", flush=True)

if __name__ == "__main__":
    diag()
