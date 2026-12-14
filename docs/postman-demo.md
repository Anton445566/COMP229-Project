# Postman demo and screenshot checklist

1. Start MongoDB, then start this app with `npm.cmd start` in the VS Code terminal. Leave it running.
2. Open the Postman desktop app. Select **Import**, then choose `postman/Incident Tracker.postman_collection.json`.
3. Open the **Incident Tracker | COMP229 Part 1** collection. Send the numbered requests individually from top to bottom. Sign-up generates a new demo email per run. Sign-in and incident creation save the returned token and ID as local collection variables.
4. Keep the request method, URL, response status and response body visible when taking screenshots. On Windows, press **Win+Shift+S**, drag over Postman, and save with the filenames below. On Sign In, manually select the response fields around the token or cover the entire token before sharing. Leave the request body, header and collection-variable tabs closed or cropped where they would expose the demo password or token.

## Exact requests

Base URL is `http://127.0.0.1:3000`. Send `Content-Type: application/json` for requests with a body. For protected rows set the Authorization tab to **Bearer Token** and paste the sign-in token, or use the imported collection's inherited authorization.

| Order | Method and path | Authorization | Body and expected result | Screenshot |
| --- | --- | --- | --- | --- |
| 1 | `POST /api/users/signup` | None | `{"name":"Demo Reporter","email":"reporter@example.test","password":"DemoOnly-229!"}`. Expect 201 and a user object. If entering it manually, use a unique demo email and use that same email in step 2. | `01-signup.png` |
| 2 | `POST /api/users/signin` | None | `{"email":"reporter@example.test","password":"DemoOnly-229!"}`. Expect 200 and a bearer token. | `02-signin.png` with token covered |
| 3 | `POST /api/incidents` | Bearer | `{"title":"Scanner offline","description":"The intake scanner cannot connect.","severity":"high"}`. Expect 201, `status: open`, and the new incident's `_id`. | `03-create.png` |
| 4 | `GET /api/incidents` | Bearer | No body. Expect 200 and an array containing the new incident. | `04-list.png` |
| 5 | `GET /api/incidents/<incidentId>` | Bearer | No body. Replace `<incidentId>` with the saved `_id`. Expect 200 and the same incident. | `05-read.png` |
| 6 | `PATCH /api/incidents/<incidentId>` | Bearer | `{"status":"resolved"}`. Expect 200 and `status: resolved`. | `06-update.png` |
| 7 | `DELETE /api/incidents/<incidentId>` | Bearer | No body. Expect 204 and an empty response. | `07-delete.png` |
| 8 | `GET /api/incidents/<incidentId>` | Bearer | No body. Expect 404 and `{"error":"Incident not found."}`. | `08-confirm-delete.png` |
| 9 | `GET /api/incidents` | None | No body. Expect 401 and a missing-token error. | `09-authorization.png` |

If the browser-based Postman app cannot reach localhost, switch to the Postman desktop app or its Desktop Agent. For a second demo run, start at Sign Up so the collection uses a new demo email.
