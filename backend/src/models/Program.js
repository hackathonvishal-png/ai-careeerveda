import mongoose from "mongoose";
import {contentPlugin} from "./plugins/contentPlugin.js";
import {mediaRefSchema, faqEntrySchema} from "./shared/schemas.js";
const feeSchema = new mongoose.Schema(
  {
    label: {type: String, default: "", maxlength: 120},
    amount: {type: String, default: "", maxlength: 60},
    note: {type: String, default: "", maxlength: 200},
  },
  {_id: false},
);
const moduleSchema = new mongoose.Schema(
  {
    n: {type: Number, default: null},
    title: {type: String, default: "", maxlength: 300},
    duration: {type: String, default: "", maxlength: 60},
    points: {type: [String], default: []},
    deliverable: {type: String, default: "", maxlength: 300},
  },
  {_id: false},
);
const programSchema = new mongoose.Schema(
  {
    title: {type: String, required: true, trim: true, maxlength: 300},
    fullTitle: {type: String, default: "", maxlength: 300},
    shortTitle: {type: String, default: "", maxlength: 160},
    subtitle: {type: String, default: "", maxlength: 300},
    category: {type: String, default: "", maxlength: 80, index: true},
    description: {type: String, default: "", maxlength: 4000},
    lead: {type: String, default: "", maxlength: 4000},
    duration: {type: String, default: "", maxlength: 80},
    mentorship: {type: [String], default: []},
    format: {type: String, default: "", maxlength: 120},
    eligibility: {type: String, default: "", maxlength: 500},
    image: {type: mediaRefSchema, default: () => ({})},
    heroMedia: {type: mediaRefSchema, default: () => ({})},
    heroVideo: {type: mediaRefSchema, default: () => ({})},
    heroMobileVideo: {type: mediaRefSchema, default: () => ({})},
    badges: {type: [String], default: []},
    overview: {type: [String], default: []},
    curriculumIntro: {type: String, default: "", maxlength: 2000},
    curriculum: {type: [String], default: []},
    modules: {type: [moduleSchema], default: []},
    outcomes: {type: [String], default: []},
    gainsIntro: {type: String, default: "", maxlength: 2000},
    gains: {type: [String], default: []},
    skills: {type: [String], default: []},
    tools: {type: [String], default: []},
    softSkills: {type: [String], default: []},
    internship: {type: [String], default: []},
    learners: {type: String, default: "", maxlength: 60},
    projects: {type: String, default: "", maxlength: 60},
    startingPrice: {type: String, default: "", maxlength: 60},
    fee: {type: feeSchema, default: null},
    emi: {type: String, default: "", maxlength: 300},
    guarantee: {type: String, default: "", maxlength: 300},
    nextBatch: {type: String, default: "", maxlength: 120},
    nextBatchMode: {type: String, enum: ["auto", "custom"], default: "auto"},
    seats: {type: String, default: "", maxlength: 120},
    faqs: {type: [faqEntrySchema], default: []},
    gallery: {type: [mediaRefSchema], default: []},
    mentors: [{type: mongoose.Schema.Types.ObjectId, ref: "Faculty"}],
    relatedPrograms: [{type: mongoose.Schema.Types.ObjectId, ref: "Program"}],
    brochureUrl: {type: String, default: "", maxlength: 1000},
    cinematic: {type: mongoose.Schema.Types.Mixed, default: () => ({})},
  },
  {timestamps: true},
);

programSchema.plugin(contentPlugin, {
  slugSource: "title",
  searchFields: ["title", "subtitle", "description", "category"],
});

export const Program = mongoose.model("Program", programSchema);
