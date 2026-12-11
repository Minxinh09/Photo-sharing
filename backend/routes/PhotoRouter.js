const express = require("express");
const Photo = require("../db/photoModel");
const User = require("../db/userModel");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const { request } = require("http");

const storage = multer.diskStorage({
  destination: (request, file, cb) => {
    cb(null, path.join(__dirname, "../images")); // Lưu vào thư mục images/ của backend
  },
  filename: (request, file, cb) => {
    // Ghép thời gian hiện tại + số ngẫu nhiên + đuôi file gốc (.jpg, .png...)
    const uniqueName =
      Date.now() + "-" + Math.round(Math.random() * 1e9) + path.extname(file.originalname);
    cb(null, uniqueName);
  },
});

const upload = multer({ storage });

router.get(["/photosOfUser/:id","/:id"], async (request, response) => {
    try{
        const user=await User.findById(request.params.id);
        if (!user){
            return response.status(400).send("Không tìm thấy user");
        
        }
         const photos= await Photo.find({user_id:request.params.id}).lean();
         const result =await Promise.all(
            photos.map(async(photo)=>{
                const comments = await Promise.all(
                    (photo.comments||[]).map(async(c)=>{
                        const author = await User.findById(c.user_id,"_id first_name last_name");
                        return{
                            _id:c._id,
                            comment:c.comment,
                            date_time:c.date_time,
                            user:author,
                        };
                    })
                );
                return {...photo,comments};
            })
         ); 
         response.json(result);  
    } catch (err){
        response.status(400).send("ID không hợp lệ");
    }
    
});
router.post("/new",upload.single("uploadedphoto"),async(request,response)=>{
    if (!request.file){
        return response.status(400).send("Vui lòng chọn file ảnh để tải lên")

    }
    try{
        const newPhoto=await Photo.create({
            file_name:request.file.filename,
            date_time:new Date(),
            user_id: request.user._id,
            comments:[],
        });
    return response.status(200).json(newPhoto);
    } catch (err){
        return response.status(500).send("Lỗi server khi lưu ảnh");
    }
})
router.post(["/commentsOfPhoto/:photo_id","/:photo_id"],async(request,response)=>{
    const {comment}=request.body;
    if (!comment||!comment.trim()){
        return response.status(400).send("Bình luận không được để trống");
    }
    try{
        const photo=await Photo.findById(request.params.photo_id);
        if (!photo){
            return response.status(400).send("Không tìm thấy ảnh");
        }
    
    const newComment={
        comment:comment.trim(),
        date_time:new Date(),
        user_id:request.user._id,
    };
    photo.comments.push(newComment);
    await photo.save();
    return response.status(200).json(newComment);
} catch (err){
    return response.status(400).send("ID không hợp lệ");
}
});


module.exports = router;
