# Kailash Hospital Website - Deployment & Infrastructure Guide

## Current Server

- **Provider:** Google Cloud Platform (GCP)
- **VM Name:** `khb-vm`
- **External IP:** `34.66.208.26`
- **OS:** Debian/Ubuntu
- **User:** `testjkt9`

## Domain & DNS

- **Registrar:** Hostinger
- **Domain:** `kailashhospitalbanda.in`

### DNS Records (Hostinger DNS Zone)

| Type | Name | Value | TTL |
|------|------|-------|-----|
| A | `@` | `34.66.208.26` | 3600 |
| A | `www` | `34.66.208.26` | 3600 |
| A | `hrms` | `34.66.208.26` | 3600 |

> Important: Make sure there are NO AAAA (IPv6) records. Hostinger sometimes adds default IPv6 records that point to their own servers, which breaks Let's Encrypt certificate issuance.

### URL Routing

| URL | App | Audience |
|-----|-----|----------|
| `https://kailashhospitalbanda.in` | Hospital public website | Patients / public |
| `https://www.kailashhospitalbanda.in` | Hospital public website | Patients / public |
| `https://hrms.kailashhospitalbanda.in` | HRMS staff login | Staff |
| `https://hrms.kailashhospitalbanda.in/kiosk` | Attendance kiosk | Staff (tablets) |
| `https://34.66.208.26` | HRMS staff login (IP fallback) | Staff |

---

## Architecture Overview

```
                          ┌─────────────────────────────────┐
                          │     hospital_nginx container     │
                          │     (ports 80 & 443)             │
Internet ────────────────►│                                  │
                          │  Domain-based routing:           │
                          │                                  │
                          │  kailashhospitalbanda.in ──────► │──► kailash-hospital (website, :80)
                          │  www.kailashhospitalbanda.in ──► │──► kailash-hospital (website, :80)
                          │                                  │
                          │  hrms.kailashhospitalbanda.in ─► │──► frontend (HRMS, :3000)
                          │      /api/* ───────────────────► │──► backend (API, :8000)
                          │      /kiosk ───────────────────► │──► kiosk (Kiosk, :3002)
                          │                                  │
                          │  IP / default ─────────────────► │──► frontend (HRMS, :3000)
                          └─────────────────────────────────┘
```

### Docker Containers

| Container | Image | Port Mapping | Network | Purpose |
|-----------|-------|-------------|---------|---------|
| `hospital_nginx` | nginx:alpine | 80:80, 443:443 | hospital_network | Reverse proxy / SSL termination |
| `kailash-hospital` | kailash-hospital-website-web | 8085:80 | hospital_network | Public hospital website |
| `hospital_frontend` | hospital-attendance-system-frontend | 3000:3000 | hospital_network | HRMS dashboard (Next.js) |
| `hospital_backend` | hospital-attendance-system-backend | 8000:8000 | hospital_network | HRMS API (FastAPI) |
| `hospital_kiosk` | hospital-attendance-system-kiosk | 3002:3002 | hospital_network | Attendance kiosk (Next.js) |
| `hospital_postgres` | postgres:15-alpine | 5432:5432 | hospital_network | Database |
| `hospital_redis` | redis:7-alpine | 6379:6379 | hospital_network | Cache/sessions |

### Docker Network

All containers communicate over a shared bridge network: `hospital-attendance-system_hospital_network`

The website container joins this network via the `external` network declaration in its `docker-compose.yml`:

```yaml
networks:
  hospital_network:
    external: true
    name: hospital-attendance-system_hospital_network
```

---

## Key Files

### Hospital Website Project (`~/kailash-hospital-website/`)

| File | Purpose |
|------|---------|
| `docker-compose.yml` | Container config; joins hospital_network |
| `Dockerfile` | Builds nginx:alpine image with website files |
| `nginx.conf` | Internal nginx config (serves static files) |
| `translations.js` | English/Hindi translation strings |
| `script.js` | Site JavaScript including language toggle |
| `style.css` | Site styles |
| `*.html` | 6 HTML pages (index, about, services, ent-department, doctors, contact) |

### HRMS Project (`~/hospital-attendance-system/`)

| File | Purpose |
|------|---------|
| `docker-compose.yml` | All HRMS containers including hospital_nginx |
| `infrastructure/nginx-docker.conf` | Main reverse proxy config (domain routing, SSL, upstreams) |
| `infrastructure/nginx-entrypoint.sh` | Auto-generates self-signed SSL cert on first run |
| `infrastructure/ssl/` | SSL certificate directory (mounted into nginx container) |

### SSL Certificates (`~/hospital-attendance-system/infrastructure/ssl/`)

| File | Source | Used for |
|------|--------|----------|
| `server.crt` / `server.key` | Self-signed (auto-generated) | IP-based access (`34.66.208.26`) |
| `website.crt` / `website.key` | Let's Encrypt | `kailashhospitalbanda.in` |
| `hrms.crt` / `hrms.key` | Let's Encrypt | `hrms.kailashhospitalbanda.in` |

Let's Encrypt certs are stored by certbot at:
```
/etc/letsencrypt/live/kailashhospitalbanda.in/
/etc/letsencrypt/live/hrms.kailashhospitalbanda.in/
```

---

## SSL Certificate Renewal

Let's Encrypt certs expire every 90 days. Certbot auto-renews them, but the renewed certs need to be copied to the ssl directory and nginx restarted.

### Manual Renewal

```bash
# Stop nginx to free port 80
cd ~/hospital-attendance-system
docker compose stop nginx

# Renew all certs
sudo certbot renew

# Copy renewed certs
sudo cp /etc/letsencrypt/live/kailashhospitalbanda.in/fullchain.pem ~/hospital-attendance-system/infrastructure/ssl/website.crt
sudo cp /etc/letsencrypt/live/kailashhospitalbanda.in/privkey.pem ~/hospital-attendance-system/infrastructure/ssl/website.key
sudo cp /etc/letsencrypt/live/hrms.kailashhospitalbanda.in/fullchain.pem ~/hospital-attendance-system/infrastructure/ssl/hrms.crt
sudo cp /etc/letsencrypt/live/hrms.kailashhospitalbanda.in/privkey.pem ~/hospital-attendance-system/infrastructure/ssl/hrms.key
sudo chown $USER:$USER ~/hospital-attendance-system/infrastructure/ssl/website.* ~/hospital-attendance-system/infrastructure/ssl/hrms.*

# Start nginx
docker compose start nginx
```

### Automated Renewal (Cron Job)

Add this to crontab (`sudo crontab -e`):

```cron
0 3 1 */2 * /home/testjkt9/renew-certs.sh >> /var/log/cert-renewal.log 2>&1
```

Create `/home/testjkt9/renew-certs.sh`:

```bash
#!/bin/bash
cd /home/testjkt9/hospital-attendance-system
docker compose stop nginx
certbot renew --quiet
cp /etc/letsencrypt/live/kailashhospitalbanda.in/fullchain.pem /home/testjkt9/hospital-attendance-system/infrastructure/ssl/website.crt
cp /etc/letsencrypt/live/kailashhospitalbanda.in/privkey.pem /home/testjkt9/hospital-attendance-system/infrastructure/ssl/website.key
cp /etc/letsencrypt/live/hrms.kailashhospitalbanda.in/fullchain.pem /home/testjkt9/hospital-attendance-system/infrastructure/ssl/hrms.crt
cp /etc/letsencrypt/live/hrms.kailashhospitalbanda.in/privkey.pem /home/testjkt9/hospital-attendance-system/infrastructure/ssl/hrms.key
chown testjkt9:testjkt9 /home/testjkt9/hospital-attendance-system/infrastructure/ssl/website.* /home/testjkt9/hospital-attendance-system/infrastructure/ssl/hrms.*
docker compose start nginx
```

```bash
sudo chmod +x /home/testjkt9/renew-certs.sh
```

---

## Deploying Website Changes

After making changes to the website code:

```bash
cd ~/kailash-hospital-website

# Pull latest code (if using git)
git pull

# Rebuild and restart
docker compose down
docker compose up -d --build
```

No need to restart `hospital_nginx` unless the nginx config changed.

---

## Migrating to a New Server

### Prerequisites on New Server

- Docker and Docker Compose installed
- Ports 80 and 443 open in firewall
- Certbot installed (`sudo apt install certbot`)

### Step-by-Step Migration

#### 1. Note the new server's IP address

```bash
curl ifconfig.me
```

#### 2. Copy both projects to the new server

```bash
# From old server or local machine:
scp -r ~/hospital-attendance-system NEW_USER@NEW_IP:~/
scp -r ~/kailash-hospital-website NEW_USER@NEW_IP:~/
```

Or clone from git repositories if available.

#### 3. Start the HRMS stack first (creates the Docker network)

```bash
cd ~/hospital-attendance-system
docker compose up -d
```

Wait until all containers are healthy:
```bash
docker ps
```

#### 4. Start the website (joins the existing network)

```bash
cd ~/kailash-hospital-website
docker compose up -d --build
```

#### 5. Get new SSL certificates

```bash
# Stop nginx temporarily
cd ~/hospital-attendance-system
docker compose stop nginx

# Get certs for both domains
sudo certbot certonly --standalone -d kailashhospitalbanda.in -d www.kailashhospitalbanda.in
sudo certbot certonly --standalone -d hrms.kailashhospitalbanda.in

# Copy certs to ssl directory
sudo cp /etc/letsencrypt/live/kailashhospitalbanda.in/fullchain.pem ~/hospital-attendance-system/infrastructure/ssl/website.crt
sudo cp /etc/letsencrypt/live/kailashhospitalbanda.in/privkey.pem ~/hospital-attendance-system/infrastructure/ssl/website.key
sudo cp /etc/letsencrypt/live/hrms.kailashhospitalbanda.in/fullchain.pem ~/hospital-attendance-system/infrastructure/ssl/hrms.crt
sudo cp /etc/letsencrypt/live/hrms.kailashhospitalbanda.in/privkey.pem ~/hospital-attendance-system/infrastructure/ssl/hrms.key
sudo chown $USER:$USER ~/hospital-attendance-system/infrastructure/ssl/website.* ~/hospital-attendance-system/infrastructure/ssl/hrms.*

# Start nginx
docker compose start nginx
```

> Note: SSL cert issuance requires DNS to already point to the new server. Do step 6 first if possible, or issue certs after DNS propagation.

#### 6. Update DNS records in Hostinger

Go to Hostinger DNS Zone and update ALL A records to the new IP:

| Type | Name | Old Value | New Value |
|------|------|-----------|-----------|
| A | `@` | `34.66.208.26` | `NEW_IP` |
| A | `www` | `34.66.208.26` | `NEW_IP` |
| A | `hrms` | `34.66.208.26` | `NEW_IP` |

DNS propagation takes 5 minutes to 48 hours.

#### 7. Verify everything works

```bash
# Check all containers are running
docker ps

# Test website
curl -I https://kailashhospitalbanda.in

# Test HRMS
curl -I https://hrms.kailashhospitalbanda.in

# Check SSL certs
echo | openssl s_client -connect kailashhospitalbanda.in:443 2>/dev/null | openssl x509 -noout -dates
```

#### 8. Set up automated cert renewal (see SSL Certificate Renewal section above)

#### 9. Restore database (if migrating HRMS data)

```bash
# On old server: dump the database
docker exec hospital_postgres pg_dump -U postgres hospital_db > backup.sql

# Copy to new server
scp backup.sql NEW_USER@NEW_IP:~/

# On new server: restore
docker cp backup.sql hospital_postgres:/tmp/
docker exec hospital_postgres psql -U postgres hospital_db -f /tmp/backup.sql
```

### Migration Checklist

- [ ] Docker & Docker Compose installed on new server
- [ ] Ports 80, 443 open in firewall
- [ ] Both projects copied to new server
- [ ] HRMS stack running (`docker compose up -d`)
- [ ] Website container running and on hospital_network
- [ ] DNS A records updated to new IP (`@`, `www`, `hrms`)
- [ ] DNS propagation complete (verify with `dig`)
- [ ] SSL certs issued for `kailashhospitalbanda.in` and `hrms.kailashhospitalbanda.in`
- [ ] Certs copied to `infrastructure/ssl/`
- [ ] Nginx restarted with new certs
- [ ] Database restored (if applicable)
- [ ] Cert renewal cron job set up
- [ ] All URLs verified working with HTTPS

---

## GCP Firewall Rules

If using GCP, ensure these firewall rules exist (via GCP Console > VPC Network > Firewall):

| Rule Name | Direction | Target Tags | Source | Protocol/Port |
|-----------|-----------|-------------|--------|---------------|
| `allow-http` | Ingress | `http-server` | `0.0.0.0/0` | TCP 80 |
| `allow-https` | Ingress | `https-server` | `0.0.0.0/0` | TCP 443 |

The VM must have network tags: `http-server`, `https-server`.

---

## Troubleshooting

### Website shows HRMS login instead
The HTTPS catch-all block is serving the wrong app. Check that `hospital_nginx` config has `default_server` on the HRMS block and domain-specific blocks for the website.

### "Connection not secure" warning
SSL certificate issue. Either the cert expired (renew it) or the wrong cert is being served. Check which cert file is configured for the domain.

### Certbot fails with IPv6 / NXDOMAIN error
- Delete any AAAA records in Hostinger DNS
- Ensure A record points to the correct IP
- Wait for DNS propagation before retrying

### Website container can't be reached by nginx
The website container must be on the `hospital_network`. Check:
```bash
docker network inspect hospital-attendance-system_hospital_network | grep kailash-hospital
```

### After reboot, containers don't start
All containers have `restart: unless-stopped`. If they don't start:
```bash
cd ~/hospital-attendance-system && docker compose up -d
cd ~/kailash-hospital-website && docker compose up -d
```
