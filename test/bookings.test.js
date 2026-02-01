const request = require("supertest");
const { createApp } = require("../src/app");

function isoFromNow(minutesFromNow) {
  return new Date(Date.now() + minutesFromNow * 60 * 1000).toISOString();
}

describe("Bookings API", () => {
  let app;

  beforeEach(() => {
    app = createApp();
  });

  test("creates a booking", async () => {
    const payload = {
      start: isoFromNow(60),
      end: isoFromNow(120),
      title: "Planning",
      bookedBy: "tester"
    };

    const res = await request(app)
      .post("/rooms/huone1/bookings")
      .send(payload)
      .expect(201);

    expect(res.body).toHaveProperty("id");
    expect(res.body.roomId).toBe("huone1");
    expect(res.body.start).toBe(payload.start);
  });

  test("rejects overlapping booking", async () => {
    const first = {
      start: isoFromNow(60),
      end: isoFromNow(120),
      title: "First",
      bookedBy: "tester"
    };

    await request(app).post("/rooms/huone1/bookings").send(first).expect(201);

    const overlap = {
      start: isoFromNow(90),
      end: isoFromNow(150),
      title: "Overlap",
      bookedBy: "tester"
    };

    await request(app)
      .post("/rooms/huone1/bookings")
      .send(overlap)
      .expect(409);
  });

  test("rejects booking in the past", async () => {
    const payload = {
      start: isoFromNow(-120),
      end: isoFromNow(-60),
      title: "Past",
      bookedBy: "tester"
    };

    await request(app)
      .post("/rooms/huone1/bookings")
      .send(payload)
      .expect(400);
  });

  test("rejects start >= end", async () => {
    const now = isoFromNow(60);
    const payload = {
      start: now,
      end: now,
      title: "Invalid",
      bookedBy: "tester"
    };

    await request(app)
      .post("/rooms/huone1/bookings")
      .send(payload)
      .expect(400);
  });

  test("rejects unknown room", async () => {
    const payload = {
      start: isoFromNow(60),
      end: isoFromNow(120),
      title: "Unknown room",
      bookedBy: "tester"
    };

    await request(app)
      .post("/rooms/unknown/bookings")
      .send(payload)
      .expect(404);
  });

  test("lists rooms with metadata", async () => {
    const res = await request(app)
      .get("/rooms")
      .expect(200);

    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(3);
    expect(res.body[0]).toHaveProperty("id");
    expect(res.body[0]).toHaveProperty("capacity");
    expect(res.body[0]).toHaveProperty("equipment");
  });

  test("lists available rooms for a time range", async () => {
    const booking = {
      start: isoFromNow(60),
      end: isoFromNow(120),
      title: "Busy",
      bookedBy: "tester"
    };

    await request(app)
      .post("/rooms/huone1/bookings")
      .send(booking)
      .expect(201);

    const res = await request(app)
      .get(`/rooms/available?start=${isoFromNow(90)}&end=${isoFromNow(100)}`)
      .expect(200);

    const ids = res.body.map((room) => room.id);
    expect(ids).not.toContain("huone1");
    expect(ids).toContain("huone2");
    expect(ids).toContain("huone3");
  });

  test("deletes booking and it no longer appears in list", async () => {
    const payload = {
      start: isoFromNow(60),
      end: isoFromNow(120),
      title: "To delete",
      bookedBy: "tester"
    };

    const createRes = await request(app)
      .post("/rooms/huone1/bookings")
      .send(payload)
      .expect(201);

    const bookingId = createRes.body.id;

    await request(app)
      .delete(`/rooms/huone1/bookings/${bookingId}`)
      .expect(204);

    const listRes = await request(app)
      .get("/rooms/huone1/bookings")
      .expect(200);

    const ids = listRes.body.map((b) => b.id);
    expect(ids).not.toContain(bookingId);
  });
});
