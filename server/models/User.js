const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Name is required"],
            trim: true
        },
        email: {
            type: String,
            required: [true, "Email is required"],
            unique: true,
            lowercase: true,
            trim: true
        },
        password: {
            type: String,
            required: [true, "Password is required"],
            minlength: 6
        },
        // Resume info
        resumePath: {
            type: String,
            default: null
        },
        resumeName: {
            type: String,
            default: null
        },
        // Profile
        jobRole: {
            type: String,
            default: ""
        },
        experience: {
            type: String,
            default: ""
        },
        skills: {
            type: [String],
            default: []
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);