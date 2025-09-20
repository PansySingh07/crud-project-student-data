
const express = require ('express'); 
const bodyParser=require('body-parser');
const Student = require('./models/Student'); 
const mongoose = require ('mongoose'); 
const multer = require('multer');
const path = require('path');

const app = express();
const port= 12345;


app.set('view engine', 'ejs'); 

app.use(bodyParser.urlencoded({extended:true}));

mongoose.connect('mongodb://127.0.0.1:27017/StudentDB');


const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'public/uploads/'); 
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname)); 
  }
});

app.use('/uploads', express.static('public/uploads'));


const upload = multer({ storage: storage });

app.post('/save', upload.single('image'), async (req, res) => {
  const { rollNo, name, major, mobileNumber, address, dob } = req.body;
  
  if (!/^\d{10}$/.test(mobileNumber)) {
    return res.send("Invalid phone number. Must be exactly 10 digits.");
  }

  const student = new Student({
    rollNo,
    name,
    major,
    mobileNumber,
    address,
    dob,
    image: req.file ? '/uploads/' + req.file.filename : null
  });

  await student.save();
  res.redirect('/');
});


app.get("/", async (req, res) => {
  try {
    const students = await Student.find();
    res.render("index", { 
      students: students,
      studentDataFromMongo: students 
    });
  } catch (err) {
    res.status(500).send("Error fetching student data");
  }
});

app.get("/edit/:id", async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    res.render("edit", { student });
  } catch (err) {
    res.status(500).send("Error fetching student for edit.");
  }
});

app.post("/update/:id", upload.single("image"), async (req, res) => {
  try {
    const { rollNo, name, major, dob, mobileNumber, address } = req.body;
    const updateData = {
      rollNo,
      name,
      major,
      dob,
      mobileNumber,
      address,
    };

    // If new image uploaded, include it in update
    if (req.file) {
      updateData.image = '/uploads/' + req.file.filename;
    }

    await Student.findByIdAndUpdate(req.params.id, updateData);
    res.redirect("/");
  } catch (err) {
    res.status(500).send("Error updating student: " + err.message);
  }
});


app.get("/delete/:id", async (req, res) => {
  try {
    await Student.findByIdAndDelete(req.params.id);
    res.redirect("/");
  } catch (err) {
    res.status(500).send("Error deleting student.");
  }
});




app.listen(port, ()=>{
    console.log(`Server is running on port : ${port}`);
});




