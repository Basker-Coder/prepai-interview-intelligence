# Run Without Docker

You only need **Node.js 20+**, **MongoDB**, and a **Gemini API key** for full AI features. Redis and Docker are **not required**.

---

## Option A — MongoDB Atlas (recommended)

1. Create a free account at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas/register)
2. Create a **free M0 cluster**
3. **Database Access** → add user + password
4. **Network Access** → allow `0.0.0.0/0` (development only)
5. Copy connection string:
   ```
   mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/interview-ai?retryWrites=true&w=majority
   ```

## Option B — Local MongoDB

```
mongodb://localhost:27017/interview-ai
```

---

## Environment Setup

Edit `server/.env`:

```env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb+srv://USER:PASS@cluster0.xxxxx.mongodb.net/interview-ai?retryWrites=true&w=majority
JWT_SECRET=your-random-secret-at-least-32-characters-long
JWT_REFRESH_SECRET=another-random-secret-at-least-32-chars
CLIENT_URL=http://localhost:5173
GEMINI_API_KEY=your-key-from-aistudio.google.com
GEMINI_MODEL=gemini-2.5-flash
```

Get a Gemini key: [aistudio.google.com/apikey](https://aistudio.google.com/apikey)

---

## Start Backend

```powershell
cd server
npm install
npm run seed:companies
npm run test:gemini
npm run dev
```

## Start Frontend

```powershell
cd client
npm install
npm run dev
```

| Service | URL |
|---------|-----|
| App | http://localhost:5173 |
| API | http://localhost:5000/api/health |

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| MongoDB connection error | Check `MONGO_URI`, Atlas IP whitelist |
| Invalid environment variables | JWT secrets must be 32+ chars |
| Gemini errors | Run `npm run test:gemini`, verify `GEMINI_API_KEY` |
| Registration fails | Password must be 8+ characters |
| AI questions not generated | Check server logs; falls back to static bank |

---

## Optional (skip for now)

- Docker / `docker-compose.yml`
- Redis (`REDIS_URL`)
- SMTP email (logs to console in dev)

See [README.md](./README.md) for full feature list and API reference.
