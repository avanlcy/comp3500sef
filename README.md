# COMP3500SEF Application Sample

To deploy this application, please use Debian 12 or other debian-based distro.

Install docker and clone the respository:
```bash
curl -fsSL https://get.docker.com -o get-docker.sh
./get-docker.sh
```

```bash
git clone https://github.com/avanavan/comp3500sef
```

A local mongoDB docker container is required:
```
docker run --name mongodb \
    -e MONGO_INITDB_ROOT_USERNAME=admin \ 
    -e MONGO_INITDB_ROOT_PASSWORD=admin123 \
    --network=host \
    -dit mongo:latest
```

Build and run the container:
```
cd comp3500sef
docker build -t fillet-bread-app .

docker run -p 3000:3000 \
  -e MONGODB_URI="mongodb://admin:admin123@localhost:27017/fillet_bread_db?authSource=admin" \
  -e SESSION_SECRET="rfhbkinrtfdguiohbn" \
  -e PORT=3000 \
  fillet-bread-app
```

The service will be accessible on `http://localhost:3000` 
and `http://localhost:3000/debug/dashboard` to load sample datas and view the login data for each roles.