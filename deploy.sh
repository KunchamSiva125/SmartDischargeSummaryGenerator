#!/bin/bash
# Smart Discharge Summary Generator - EC2 Deployment Script

echo "Starting deployment setup..."

# 1. Update and install dependencies
sudo apt update && sudo apt upgrade -y
sudo apt install -y nginx docker.io docker-compose git nodejs npm

# 2. Add user to docker group
sudo usermod -aG docker ubuntu

# 3. Setup Backend
echo "Configuring Backend..."
cd fastapi-backend
if [ ! -f .env ]; then
    cp .env.example .env
    echo "PLEASE UPDATE fastapi-backend/.env WITH PRODUCTION CREDENTIALS!"
fi

# Build and run backend
sudo docker-compose up -d --build

# 4. Setup Frontend
echo "Building Frontend..."
cd ../my-project
npm install
npm run build

# 5. Configure Nginx
echo "Configuring Nginx..."
# (This part requires user to provide domain/IP, but we can set up a default)
sudo tee /etc/nginx/sites-available/discharge-gen <<EOF
server {
    listen 80;
    server_name _;

    location / {
        root $(pwd)/dist;
        index index.html;
        try_files \$uri \$uri/ /index.html;
    }

    location /api/v1 {
        proxy_pass http://localhost:8000/api/v1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }
}
EOF

sudo ln -s /etc/nginx/sites-available/discharge-gen /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl restart nginx

echo "Deployment complete! Please ensure your Security Group allows traffic on Port 80 and 8000."
