#!/bin/bash
set -e

# Run this ONCE on your VPS to set up unbbl.me alongside prismpages.com
# Usage: bash server-setup.sh

echo "=== Setting up unbbl.me on VPS ==="

# Create web root
sudo mkdir -p /var/www/unbbl.me
sudo chown $USER:$USER /var/www/unbbl.me

# Copy nginx config
sudo cp nginx/unbbl.me.conf /etc/nginx/sites-available/unbbl.me
sudo ln -sf /etc/nginx/sites-available/unbbl.me /etc/nginx/sites-enabled/unbbl.me

# Test nginx config (prismpages.com stays untouched)
sudo nginx -t

# Reload nginx
sudo systemctl reload nginx

echo "=== Nginx configured for unbbl.me ==="
echo ""
echo "Next steps:"
echo "  1. Point unbbl.me DNS (A record) to this server's IP"
echo "  2. Run: sudo certbot --nginx -d unbbl.me -d www.unbbl.me"
echo "  3. Then uncomment the HTTPS block in /etc/nginx/sites-available/unbbl.me"
echo "     and uncomment the HTTP->HTTPS redirect"
echo "  4. Run: sudo systemctl reload nginx"
echo ""
echo "Your prismpages.com config is untouched."
