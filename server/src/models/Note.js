const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const SYMPTOMS = ["wellBeing", "headache", "runnyNose", "itchyNose", "itchyEyes", "cough"];

const symptomField = { type: Number, min: 0, max: 5, default: 0 };

const noteSchema = new Schema({
    user: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    date: {
        type: String,
        required: true
    },
    wellBeing: symptomField,
    headache: symptomField,
    runnyNose: symptomField,
    itchyNose: symptomField,
    itchyEyes: symptomField,
    cough: symptomField,
    freeNote: {
        type: String,
        default: "",
        maxlength: 500
    }
}, { timestamps: true });

noteSchema.index({ user: 1, date: 1 }, { unique: true });

noteSchema.set("toJSON", {
    transform: (doc, ret) => {
        delete ret._id;
        delete ret.__v;
        delete ret.user;
        delete ret.createdAt;
        return ret;
    }
});

module.exports = mongoose.model("Note", noteSchema);
module.exports.SYMPTOMS = SYMPTOMS;
