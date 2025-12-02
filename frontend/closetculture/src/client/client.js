import axios from "axios";

const base = process.env.REACT_APP_BASE_URL;

//get data --------------------------------------------

const fetchGetData = async (uri) => {
  const url = `${base}${uri}`;
  return axios.get(url).catch((err) => {
    console.log("error while getting data:", err);
    throw err;
  });
};

const fetchGetDataWithToken = async (uri) => {
  const url = `${base}${uri}`;
  const token = localStorage.getItem("token");
  return axios
    .get(url, { headers: { Authorization: `Bearer ${token}` } })
    .catch((err) => {
      console.log("Error while get data with token:", err);
      throw err;
    });
};

const fetchGetDataWithArrayBuffer = async (uri) => {
  const url = `${base}${uri}`;

  return axios.get(url, { responseType: "arraybuffer" }).catch((err) => {
    console.log("Error while getting data with arraybuffer", err);
    throw err;
  });
};

const fetchGetDataArrayBufferWithToken = async (uri) => {
  const url = `${base}${uri}`;
  const token = localStorage.getItem("token");

  return axios
    .get(url, {
      responseType: "arraybuffer",
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    .catch((err) => {
      console.log("Error while getting data with arraybuffer", err);
    });
};


//post data --------------------------------------------

const fetchPostData = async (uri, payload) => {
  const url = `${base}${uri}`;
  return axios.post(url, payload).catch((err) => {
    console.log("Error while posting data: ", err);
    throw err;
  });
};

const fetchPostDataWithToken = async (uri, payload) => {
  const url = `${base}${uri}`;
  const token = localStorage.getItem("token");

  return axios
    .post(url, payload, { headers: { Authorization: `Bearer ${token}` } })
    .catch((err) => {
      console.log("Error while posting data with Token: ", err);
      throw err;
    });
};

const fetchPostImageDataWithToken = async (uri, file) => {
  const url = `${base}${uri}`;
  const token = localStorage.getItem("token");

  const formData = new FormData();
  formData.append("file", file);

  return axios
    .post(url, formData, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "multipart/form-data",
      },
    })
    .catch((err) => {
      console.log("Error while upload formData: ", err);
      throw err;
    });
};

//put data ---------------------------------------------

const fetchPutDataWithToken = async (uri, payload) => {
  const url = `${base}${uri}`;
  const token = localStorage.getItem("token");

  return axios
    .put(url, payload, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
    .catch((err) => {
      console.log("Error while putting data with token: ", err);
      throw err;
    });
};

//Delete data --------------------------------------------

const fetchDeleteDataWithToken = async (uri) => {
  const url = `${base}${uri}`;
  const token = localStorage.getItem("token");

  return axios
    .delete(url, { headers: { Authorization: `Bearer ${token}` } })
    .catch((err) => {
      console.log("Error while deleting data:", err);
      throw err;
    });
};

export default fetchGetData;
export {
  fetchPostData,
  fetchGetDataWithArrayBuffer,
  fetchGetDataWithToken,
  fetchDeleteDataWithToken,
  fetchPutDataWithToken,
  fetchPostDataWithToken,
  fetchPostImageDataWithToken,
  fetchGetDataArrayBufferWithToken
};
