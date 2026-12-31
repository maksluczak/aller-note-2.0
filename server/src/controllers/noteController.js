const noteService = require("../services/noteService");
const { monthSchema, noteDateSchema, noteSchema } = require("../validation/validationSchemas");

const getNoteDates = async (req, res) => {
    const { month } = monthSchema.parse(req.query);
    const dates = await noteService.getNoteDates(req.user.id, month);
    res.json(dates);
};

const getNoteByDate = async (req, res) => {
    const { date } = noteDateSchema.parse(req.params);
    const note = await noteService.getNote(req.user.id, date);
    res.json(note);
};

const saveNote = async (req, res) => {
    const { date } = noteDateSchema.parse(req.params);
    const data = noteSchema.parse(req.body);

    const note = await noteService.saveNote(req.user.id, date, data);
    res.json(note);
};

const deleteNote = async (req, res) => {
    const { date } = noteDateSchema.parse(req.params);
    await noteService.deleteNote(req.user.id, date);
    res.sendStatus(204);
};

module.exports = {
    getNoteDates,
    getNoteByDate,
    saveNote,
    deleteNote
};
