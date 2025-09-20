const mongoose = require ('mongoose')

const studentSchema = new mongoose.Schema({
    image: {
  type: String,
  required: false
},
    rollNo : String,
    name : String,
    major: String,
    mobileNumber: String,
    address: String,
    dob: {
  type: Date,
  required: true
}

    
})


module.exports = mongoose.model('Student', studentSchema)

