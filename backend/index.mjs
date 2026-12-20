import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DynamoDBDocumentClient,
  ScanCommand,
  GetCommand,
  UpdateCommand,
  TransactWriteCommand,
} from "@aws-sdk/lib-dynamodb";
import crypto from "crypto";

const db = DynamoDBDocumentClient.from(new DynamoDBClient({}));

const res = (statusCode, body) => ({
  statusCode,
  headers: {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,PATCH,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  },
  body: JSON.stringify(body),
});

export const handler = async (event) => {
  const method = event.requestContext?.http?.method;
  const path = event.rawPath || "";
  const body = event.body ? JSON.parse(event.body) : {};

  if (method === "OPTIONS") return res(200, {});

  try {
    if (method === "GET" && path === "/state") {
      const [points, shelters, claims] = await Promise.all([
        db.send(new ScanCommand({ TableName: "CollectionPoints" })),
        db.send(new ScanCommand({ TableName: "Shelters" })),
        db.send(new ScanCommand({ TableName: "Claims" })),
      ]);
      return res(200, {
        collectionPoints: points.Items || [],
        shelters: shelters.Items || [],
        claims: claims.Items || [],
      });
    }

    if (method === "POST" && path === "/claims") {
      const {
        volunteerName,
        pointId,
        shelterId,
        blanketsQty = 0,
        jacketsQty = 0,
        expectedVersion,
      } = body;

      if (!volunteerName || !pointId || !shelterId || (blanketsQty <= 0 && jacketsQty <= 0)) {
        return res(400, { error: "Missing required fields or zero quantity." });
      }

      const claimItem = {
        claimId: `cl-${crypto.randomUUID().slice(0, 8)}`,
        volunteerName,
        pointId,
        shelterId,
        blanketsQty,
        jacketsQty,
        status: "CLAIMED",
        alert: null,
        suggestedShelterId: null,
        createdAt: new Date().toISOString(),
      };

      try {
        await db.send(
          new TransactWriteCommand({
            TransactItems: [
              {
                Update: {
                  TableName: "CollectionPoints",
                  Key: { pointId },
                  UpdateExpression:
                    "SET blanketsAvailable = blanketsAvailable - :b, jacketsAvailable = jacketsAvailable - :j, version = version + :one",
                  ConditionExpression:
                    "blanketsAvailable >= :b AND jacketsAvailable >= :j AND version = :v",
                  ExpressionAttributeValues: {
                    ":b": blanketsQty,
                    ":j": jacketsQty,
                    ":v": expectedVersion,
                    ":one": 1,
                  },
                },
              },
              { Put: { TableName: "Claims", Item: claimItem } },
            ],
          })
        );
        return res(201, { claim: claimItem });
      } catch (err) {
        if (err.name === "TransactionCanceledException") {
          return res(409, {
            error: "Stock was just claimed by another volunteer. Please refresh.",
          });
        }
        throw err;
      }
    }

    if (method === "PATCH" && path.startsWith("/claims/")) {
      const claimId = event.pathParameters?.claimId || path.split("/")[2];
      const existing = await db.send(new GetCommand({ TableName: "Claims", Key: { claimId } }));
      if (!existing.Item) return res(404, { error: "Claim not found" });
      const claim = existing.Item;

      if (body.status === "CANCELLED") {
        await db.send(
          new TransactWriteCommand({
            TransactItems: [
              {
                Update: {
                  TableName: "Claims",
                  Key: { claimId },
                  UpdateExpression: "SET #status = :cancelled, alert = :null",
                  ConditionExpression: "#status <> :cancelled AND #status <> :delivered",
                  ExpressionAttributeNames: { "#status": "status" },
                  ExpressionAttributeValues: {
                    ":cancelled": "CANCELLED",
                    ":delivered": "DELIVERED",
                    ":null": null,
                  },
                },
              },
              {
                Update: {
                  TableName: "CollectionPoints",
                  Key: { pointId: claim.pointId },
                  UpdateExpression:
                    "SET blanketsAvailable = blanketsAvailable + :b, jacketsAvailable = jacketsAvailable + :j, version = version + :one",
                  ExpressionAttributeValues: {
                    ":b": claim.blanketsQty,
                    ":j": claim.jacketsQty,
                    ":one": 1,
                  },
                },
              },
            ],
          })
        );
        return res(200, { message: "Claim cancelled and stock restored." });
      }

      if (body.newShelterId) {
        if (claim.status !== "CLAIMED" && claim.status !== "IN_TRANSIT") {
          return res(400, { error: "Only active claims (CLAIMED or IN_TRANSIT) can be rerouted." });
        }
        if (body.newShelterId === claim.shelterId) {
          return res(400, { error: "Please choose a different shelter to reroute to." });
        }
        const targetShelter = await db.send(
          new GetCommand({ TableName: "Shelters", Key: { shelterId: body.newShelterId } })
        );
        if (!targetShelter.Item) {
          return res(404, { error: "Target shelter not found." });
        }

        await db.send(
          new UpdateCommand({
            TableName: "Claims",
            Key: { claimId },
            UpdateExpression: "SET shelterId = :s, alert = :null, suggestedShelterId = :null",
            ExpressionAttributeValues: { ":s": body.newShelterId, ":null": null },
          })
        );
        return res(200, { message: "Claim rerouted.", shelterId: body.newShelterId });
      }

      await db.send(
        new UpdateCommand({
          TableName: "Claims",
          Key: { claimId },
          UpdateExpression: "SET #status = :st, alert = :null",
          ExpressionAttributeNames: { "#status": "status" },
          ExpressionAttributeValues: { ":st": body.status, ":null": null },
        })
      );
      return res(200, { message: `Status updated to ${body.status}` });
    }

    if (method === "PATCH" && path.startsWith("/shelters/")) {
      const shelterId = event.pathParameters?.shelterId || path.split("/")[2];
      const { blanketsNeeded, jacketsNeeded } = body;

      await db.send(
        new UpdateCommand({
          TableName: "Shelters",
          Key: { shelterId },
          UpdateExpression: "SET blanketsNeeded = :b, jacketsNeeded = :j, updatedAt = :now",
          ExpressionAttributeValues: {
            ":b": blanketsNeeded,
            ":j": jacketsNeeded,
            ":now": new Date().toISOString(),
          },
        })
      );

      const [claimsRes, sheltersRes] = await Promise.all([
        db.send(new ScanCommand({ TableName: "Claims" })),
        db.send(new ScanCommand({ TableName: "Shelters" })),
      ]);

      const activeClaims = (claimsRes.Items || []).filter(
        (c) => c.shelterId === shelterId && (c.status === "CLAIMED" || c.status === "IN_TRANSIT")
      );
      const incomingBlankets = activeClaims.reduce((s, c) => s + c.blanketsQty, 0);
      const incomingJackets = activeClaims.reduce((s, c) => s + c.jacketsQty, 0);

      let flaggedCount = 0;
      if (incomingBlankets > blanketsNeeded || incomingJackets > jacketsNeeded) {
        const alt = (sheltersRes.Items || []).find(
          (s) => s.shelterId !== shelterId && (s.blanketsNeeded > 0 || s.jacketsNeeded > 0)
        );
        await Promise.all(
          activeClaims.map((c) =>
            db.send(
              new UpdateCommand({
                TableName: "Claims",
                Key: { claimId: c.claimId },
                UpdateExpression: "SET alert = :a, suggestedShelterId = :alt",
                ExpressionAttributeValues: {
                  ":a": "SHELTER_NEED_CHANGED",
                  ":alt": alt ? alt.shelterId : null,
                },
              })
            )
          )
        );
        flaggedCount = activeClaims.length;
      }

      return res(200, { message: "Shelter updated", flaggedClaims: flaggedCount });
    }

    return res(404, { error: "Route not found" });
  } catch (err) {
    console.error(err);
    return res(500, { error: err.message });
  }
};