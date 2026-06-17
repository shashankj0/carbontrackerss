FROM nginx:alpine

# Copy local application source files into Nginx default public directory
COPY index.html /usr/share/nginx/html/index.html
COPY index.css /usr/share/nginx/html/index.css
COPY index.js /usr/share/nginx/html/index.js
COPY sw.js /usr/share/nginx/html/sw.js

# Custom configuration with enterprise-grade Nginx security headers
RUN echo 'server { \
    listen 8080; \
    server_name localhost; \
    \
    # Security Headers \
    add_header Content-Security-Policy "default-src '\''self'\'' https://fonts.googleapis.com https://fonts.gstatic.com; style-src '\''self'\'' '\''unsafe-inline'\'' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src '\''self'\'' data:; frame-ancestors '\''none'\''; object-src '\''none'\'';" always; \
    add_header X-Frame-Options "DENY" always; \
    add_header X-Content-Type-Options "nosniff" always; \
    add_header Referrer-Policy "strict-origin-when-cross-origin" always; \
    add_header Permissions-Policy "geolocation=(), microphone=(), camera=()" always; \
    \
    location / { \
        root /usr/share/nginx/html; \
        index index.html; \
        try_files $uri $uri/ /index.html; \
    } \
}' > /etc/nginx/conf.d/default.conf

# Expose port 8080 as required by GCP Cloud Run environment contracts
EXPOSE 8080

CMD ["nginx", "-g", "daemon off;"]
