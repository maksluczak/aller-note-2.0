const Note = require("../models/Note");
const AppError = require("../utils/AppError");
const { todayInPoland } = require("../utils/dates");

const getNoteDates = async (userId, month) => {
    const notes = await Note.find({ user: userId, date: { $gte: `${month}-01`, $lte: `${month}-31` } })
        .select("date")
        .sort({ date: 1 });

    return notes.map((note) => note.date);
};

const getNote = async (userId, date) => {
    const note = await Note.findOne({ user: userId, date });
    if (!note) {
        throw new AppError(404, "notes.not_found");
    }
    return note;
};

const saveNote = async (userId, date, data) => {
    if (date > todayInPoland()) {
        throw new AppError(400, "notes.future_date");
    }

    return Note.findOneAndUpdate(
        { user: userId, date },
        data,
        { upsert: true, returnDocument: "after", runValidators: true }
    );
};

const deleteNote = async (userId, date) => {
    const { deletedCount } = await Note.deleteOne({ user: userId, date });
    if (deletedCount === 0) {
        throw new AppError(404, "notes.not_found");
    }
};

module.exports = {
    getNoteDates,
    getNote,
    saveNote,
    deleteNote
};
