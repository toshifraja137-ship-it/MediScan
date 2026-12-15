const imagekit = require("../config/imagekit");

const uploadImage = async (file) => {
  const result = await imagekit.upload({
    file: file.buffer,
    fileName: `medicine-${Date.now()}-${file.originalname}`,
    folder: "/mediscan/medicines",
  });

  return {
    url: result.url,
    fileId: result.fileId,
  };
};

module.exports = uploadImage;