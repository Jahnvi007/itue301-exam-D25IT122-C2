# Performance evidence – lazy loading

| Build | Main JS bundle size (kB) |
|---|---:|
| Before lazy loading | ____ |
| After lazy loading | ____ |
## REST maturity (Richardson Maturity Model)

The API reaches **Level 2**: it uses separate resources (`/doctors`, `/appointments`, `/auth`), proper HTTP verbs (GET, POST, PATCH) and meaningful status codes (200, 201, 400, 401, 403, 404, 409).
It does not reach Level 3 because responses carry no hypermedia (HATEOAS) links telling the client what it can do next.