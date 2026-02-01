// Central list of allowed rooms and their metadata.
const ROOMS = Object.freeze([
  {
    id: "huone1",
    name: "Huone 1",
    size: "small",
    capacity: 4,
    equipment: ["screen"]
  },
  {
    id: "huone2",
    name: "Huone 2",
    size: "medium",
    capacity: 8,
    equipment: ["screen", "whiteboard"]
  },
  {
    id: "huone3",
    name: "Huone 3",
    size: "large",
    capacity: 16,
    equipment: ["screen", "whiteboard", "video"]
  }
]);

const ROOMS_BY_ID = Object.freeze(
  ROOMS.reduce((acc, room) => {
    acc[room.id] = room;
    return acc;
  }, {})
);

function isAllowedRoomId(roomId) {
  return Boolean(ROOMS_BY_ID[roomId]);
}

function getRoomById(roomId) {
  return ROOMS_BY_ID[roomId] || null;
}

module.exports = {
  ROOMS,
  isAllowedRoomId,
  getRoomById
};
