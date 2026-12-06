from __future__ import annotations

import uuid

from fastapi.testclient import TestClient

from .helpers import make_image, upload


def test_contributor_can_delete_own_photo_with_key(client: TestClient) -> None:
    key = str(uuid.uuid4())
    uploaded = upload(client, make_image(label="mine"), client_uuid=key)
    assert uploaded.status_code == 201, uploaded.text
    photo = uploaded.json()["photo"]

    # The deletion key is never part of the public record.
    assert key not in uploaded.text
    assert key not in client.get("/api/points/tuyuksu-glacier/photos").text

    deleted = client.delete(f"/api/photos/{photo['id']}", headers={"X-Deletion-Key": key})
    assert deleted.status_code == 204
    assert client.get(photo["url"]).status_code == 404
    assert client.get("/api/points/tuyuksu-glacier/photos").json()["items"] == []

    # Deleting twice is a plain 404.
    again = client.delete(f"/api/photos/{photo['id']}", headers={"X-Deletion-Key": key})
    assert again.status_code == 404


def test_wrong_or_missing_key_cannot_delete(client: TestClient) -> None:
    uploaded = upload(client, make_image(label="not-yours"))
    assert uploaded.status_code == 201, uploaded.text
    photo = uploaded.json()["photo"]

    for headers in ({}, {"X-Deletion-Key": "nope"}, {"X-Deletion-Key": str(uuid.uuid4())}):
        response = client.delete(f"/api/photos/{photo['id']}", headers=headers)
        assert response.status_code == 404
    assert client.get(photo["url"]).status_code == 200


def test_unknown_photo_and_wrong_key_look_the_same(client: TestClient) -> None:
    response = client.delete(
        f"/api/photos/{uuid.uuid4()}", headers={"X-Deletion-Key": str(uuid.uuid4())}
    )
    assert response.status_code == 404
