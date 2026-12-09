# Featherweight Sanctuary backend

This Node.js service validates authored quests, scenes and NPC personas for a narrative game. Its scene fixture describes a forest gate and a memory orb with prefab IDs, spatial coordinates and interaction affordances. A Unity consumer can use those records to place objects in a scene.

## Run the example

Use Node.js 20 or later and npm. From this directory, run the following commands.

```sh
npm ci
npm run validate:fixtures
npm test
npm run lint
npm start
```

In another terminal, request the forest scene. The `scene.nodes` array contains the gate at `[6, 0, 12]` and the orb at `[-2, 1, 9]`.

```sh
curl -s http://localhost:4000/api/v1/scene/fixture/forest_of_hesitation
```

## Content contract

`POST /api/v1/validate` takes a JSON object containing `kind` and `payload`. Supported kinds are `quest`, `scene` and `persona`. The route checks serialized UTF-8 size, a small set of content rules and the corresponding JSON schema. A valid package returns HTTP 200. Invalid content returns HTTP 400, and exceeding 20,000 bytes returns HTTP 429. Recognized kinds receive an authored fallback in these rejection responses.

The [schemas](schemas) specify the wire format. The [integration tests](test/api.test.mjs) exercise the routes over loopback HTTP and require no API credentials. The fixture checker uses the same validators as the server.

The optional `/api/v1/npc/talk` and `/api/v1/quest/propose` routes use Gemini and require a separately configured `GEMINI_API_KEY` and an available model. The offline checks cover content validation and fixture retrieval. `PORT` defaults to `4000`.
