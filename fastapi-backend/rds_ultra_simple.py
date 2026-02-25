import socket
import sys

host = "fastapi-aws-database.cvweouuqyd4w.ap-south-2.rds.amazonaws.com"
print(f"Resolving {host}...", flush=True)
try:
    ip = socket.gethostbyname(host)
    print(f"Resolved to: {ip}", flush=True)
    
    print(f"Connecting to {ip}:5432...", flush=True)
    s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    s.settimeout(5)
    s.connect((ip, 5432))
    print("SUCCESS", flush=True)
    s.close()
except Exception as e:
    print(f"ERROR: {e}", flush=True)
