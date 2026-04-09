# Basic Example

Run the package example from the repository root:

```bash
npm install
npm run example:basic
```

Then test endpoints:

```bash
curl http://localhost:3000/users?page=2
curl -X POST http://localhost:3000/users/10 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer token" \
  -d '{"name":"Taylor"}'
```
