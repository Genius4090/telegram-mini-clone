let ul__form = document.querySelector(".ul-form");
let fileUpload = document.querySelector(".fileUpload");
let ul__box = document.querySelector(".ul-box");
let messageList = get("messages") || [];

function get(key) {
  try {
    let result = JSON.parse(localStorage.getItem(key));
    return result;
  } catch {
    return localStorage.getItem(key);
  }
}

function set(key, value) {
  localStorage.setItem(
    key,
    typeof value == "object" ? JSON.stringify(value) : value
  );
}

let renderMessage = (arr, list) => {
  list.innerHTML = "";

  const spacer = document.createElement("div");
  spacer.className = "flex-1";
  list.appendChild(spacer);

  arr.forEach((item) => {
    let newLi = document.createElement("div");
    newLi.className = "p-2 relative pr-[20px] w-[80%]";

    newLi.innerHTML = `
      <li class="p-2 bg-white w-[80%] rounded-2xl ml-auto message-item list-none">
        ${
          item.img
            ? `<img class="rounded-xl w-full py-1" src="${item.img}" />`
            : ""
        }
        ${
          item.audio
            ? `<audio controls class="w-full mt-2" src="${item.audio}"></audio>`
            : ""
        }
        ${
          item.video
            ? `
          <video controls class="w-full mt-2 rounded-xl">
            <source src="${item.video}" type="video/webm">
          </video>
        `
            : ""
        }
        
        <p class="mt-[5px]">${item.content}</p>
        <span class="text-[13px] absolute bottom-2 right-7 text-gray-500">${
          item.time
        }</span>
      </li>
    `;

    list.appendChild(newLi);
  });

  list.scrollTop = list.scrollHeight;
};

renderMessage(messageList, ul__box);

set("messages", messageList);

let date = new Date();

let imgUrl;

fileUpload.addEventListener("change", (e) => {
  imgUrl = URL.createObjectURL(e.target.files[0]);
});

ul__form.addEventListener("submit", (e) => {
  e.preventDefault();
  let data = {
    id: messageList[messageList.length - 1]?.id
      ? messageList[messageList.length - 1]?.id + 1
      : 1,
    img: imgUrl || "",
    content: e.target.content.value,
    time: `${date.toString().split(" ")[4].split(":")[0]}:${
      date.toString().split(" ")[4].split(":")[1]
    }`,
  };
  messageList.push(data);
  set("messages", messageList);
  imgUrl = null;

  renderMessage(messageList, ul__box);
  e.target.reset();
});

// MIC BTN

let micButton = document.querySelector(".mic-button");
let micIcon = micButton.querySelector("i"); // select the icon
let mediaRecorder;
let audioChunks = [];

if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
  micButton.addEventListener("mousedown", async () => {
    try {
      // Change icon to recording state
      micIcon.classList.remove("bx-microphone");
      micIcon.classList.add("bxs-microphone"); // bold mic or any other icon

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorder = new MediaRecorder(stream);
      audioChunks = [];

      mediaRecorder.ondataavailable = (e) => {
        audioChunks.push(e.data);
      };

      mediaRecorder.onstop = () => {
        // Restore icon when recording stops
        micIcon.classList.remove("bxs-microphone");
        micIcon.classList.add("bx-microphone");

        const audioBlob = new Blob(audioChunks, { type: "audio/mp3" });
        const audioUrl = URL.createObjectURL(audioBlob);

        let data = {
          id: messageList[messageList.length - 1]?.id
            ? messageList[messageList.length - 1]?.id + 1
            : 1,
          audio: audioUrl,
          content: "",
          time: `${new Date().toTimeString().split(" ")[0].slice(0, 5)}`,
        };

        messageList.push(data);
        set("messages", messageList);
        renderMessage(messageList, ul__box);
      };

      mediaRecorder.start();
    } catch (err) {
      console.error("Microphone access denied", err);
    }
  });

  micButton.addEventListener("mouseup", () => {
    if (mediaRecorder && mediaRecorder.state !== "inactive") {
      mediaRecorder.stop();
    }
  });

  micButton.addEventListener("mouseleave", () => {
    if (mediaRecorder && mediaRecorder.state !== "inactive") {
      mediaRecorder.stop();
    }
  });
}

//CAM BTN

let camButton = document.querySelector(".camera-button");
let camIcon = camButton.querySelector("i");
let camRecorder;
let camChunks = [];

if (navigator.mediaDevices?.getUserMedia) {
  camButton.addEventListener("mousedown", async () => {
    try {
      camIcon.classList.replace("bx-camera", "bxs-camera");

      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });

      camRecorder = new MediaRecorder(stream);
      camChunks = [];

      camRecorder.ondataavailable = (e) => camChunks.push(e.data);

      camRecorder.onstop = () => {
        camIcon.classList.replace("bxs-camera", "bx-camera");

        const camBlob = new Blob(camChunks, { type: "video/webm" });
        const camUrl = URL.createObjectURL(camBlob);

        messageList.push({
          id: messageList.at(-1)?.id + 1 || 1,
          video: camUrl,
          content: "",
          time: new Date().toTimeString().slice(0, 5),
        });

        set("messages", messageList);
        renderMessage(messageList, ul__box);
      };

      camRecorder.start();
    } catch (err) {
      console.error("Camera access denied", err);
    }
  });

  ["mouseup", "mouseleave"].forEach((evt) => {
    camButton.addEventListener(evt, () => {
      if (camRecorder?.state !== "inactive") camRecorder.stop();
    });
  });
}
