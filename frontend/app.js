let currentUser = null;
let currentRoom = null;

let recorder = null;
let audioChunks = [];

// =====================================================
// ELEMENTS
// =====================================================

const loginScreen = document.getElementById("loginScreen");
const roomScreen = document.getElementById("roomScreen");
const chatScreen = document.getElementById("chatScreen");

const nameInput = document.getElementById("name");
const sourceLanguage = document.getElementById("sourceLanguage");
const targetLanguage = document.getElementById("targetLanguage");

const loginButton = document.getElementById("loginButton");

const displayName = document.getElementById("displayName");
const displaySource = document.getElementById("displaySource");
const displayTarget = document.getElementById("displayTarget");

const createRoom = document.getElementById("createRoom");
const joinRoom = document.getElementById("joinRoom");
const roomCodeInput = document.getElementById("roomCodeInput");

const displayRoomCode = document.getElementById("displayRoomCode");

const chatUser = document.getElementById("chatUser");
const chatSource = document.getElementById("chatSource");
const chatTarget = document.getElementById("chatTarget");

const startRecording =
document.getElementById("startRecording");

const stopRecording =
document.getElementById("stopRecording");

const status =
document.getElementById("status");

const conversation =
document.getElementById("conversation");

const leaveRoom =
document.getElementById("leaveRoom");

// =====================================================
// LOGIN
// =====================================================

loginButton.onclick = function () {


const name = nameInput.value.trim();

if (!name) {

    showError(
        "loginError",
        "Please enter your name."
    );

    return;
}

currentUser = {
    name: name,
    sourceLanguage: sourceLanguage.value,
    targetLanguage: targetLanguage.value
};

localStorage.setItem(
    "translatorUser",
    JSON.stringify(currentUser)
);

displayName.textContent =
    currentUser.name;

displaySource.textContent =
    currentUser.sourceLanguage;

displayTarget.textContent =
    currentUser.targetLanguage;

loginScreen.style.display = "none";

roomScreen.style.display = "block";


};

// =====================================================
// CREATE ROOM
// =====================================================

createRoom.onclick = function () {


currentRoom = generateRoomCode();

enterChat();


};

// =====================================================
// JOIN ROOM
// =====================================================

joinRoom.onclick = function () {


const code =
    roomCodeInput.value
        .trim()
        .toUpperCase();

if (code.length !== 5) {

    showError(
        "roomError",
        "Please enter a valid 5-character room code."
    );

    return;
}

currentRoom = code;

enterChat();


};

// =====================================================
// ENTER CHAT
// =====================================================

function enterChat() {


displayRoomCode.textContent =
    currentRoom;

chatUser.textContent =
    currentUser.name;

chatSource.textContent =
    currentUser.sourceLanguage;

chatTarget.textContent =
    currentUser.targetLanguage;

roomScreen.style.display = "none";

chatScreen.style.display = "block";

status.textContent =
    "Waiting for someone to join...";


}

// =====================================================
// GENERATE ROOM CODE
// =====================================================

function generateRoomCode() {


const characters =
    "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

let code = "";

for (let i = 0; i < 5; i++) {

    const index =
        Math.floor(
            Math.random() *
            characters.length
        );

    code += characters[index];
}

return code;


}

// =====================================================
// START RECORDING
// =====================================================

startRecording.onclick = async function () {


try {

    const stream =
        await navigator.mediaDevices.getUserMedia({
            audio: true
        });

    audioChunks = [];

    recorder =
        new MediaRecorder(stream);

    recorder.ondataavailable =
        function (event) {

            audioChunks.push(
                event.data
            );
        };

    recorder.start();

    status.textContent =
        "🎤 Listening...";

    startRecording.disabled =
        true;

    stopRecording.disabled =
        false;

} catch (error) {

    console.error(error);

    status.textContent =
        "Microphone permission denied.";
}


};

// =====================================================
// STOP RECORDING
// =====================================================

stopRecording.onclick = function () {


if (!recorder) {
    return;
}

recorder.onstop = async function () {

    status.textContent =
        "⏳ Translating...";

    recorder.stream
        .getTracks()
        .forEach(function (track) {
            track.stop();
        });

    const audioBlob =
        new Blob(
            audioChunks,
            {
                type: "audio/webm"
            }
        );

    const formData =
        new FormData();

    formData.append(
        "file",
        audioBlob,
        "speech.webm"
    );

    try {

        const response =
            await fetch(
                "http://localhost:8000/transcribe",
                {
                    method: "POST",
                    body: formData
                }
            );

        const result =
            await response.json();

        if (!response.ok) {

            throw new Error(
                "Translation failed"
            );
        }

        addMessage(
            result.english,
            result.chinese
        );

        status.textContent =
            "Ready";

    } catch (error) {

        console.error(error);

        status.textContent =
            "❌ Translation failed.";
    }

    startRecording.disabled =
        false;

    stopRecording.disabled =
        false;
};

recorder.stop();


};

// =====================================================
// ADD MESSAGE
// =====================================================

function addMessage(
original,
translation
) {


const message =
    document.createElement("div");

message.style.background =
    "#eaf4ff";

message.style.padding =
    "15px";

message.style.margin =
    "15px 0";

message.style.borderRadius =
    "15px";

const name =
    document.createElement("strong");

name.textContent =
    currentUser.name;

const originalText =
    document.createElement("p");

originalText.textContent =
    original;

const translationText =
    document.createElement("p");

translationText.textContent =
    translation;

message.appendChild(name);

message.appendChild(
    originalText
);

message.appendChild(
    translationText
);

conversation.appendChild(
    message
);


}

// =====================================================
// LEAVE ROOM
// =====================================================

leaveRoom.onclick = function () {


currentRoom = null;

chatScreen.style.display =
    "none";

roomScreen.style.display =
    "block";

conversation.innerHTML = "";

status.textContent = "";


};

// =====================================================
// SHOW ERROR
// =====================================================

function showError(
elementId,
message
) {


const element =
    document.getElementById(
        elementId
    );

element.textContent =
    message;

element.style.display =
    "block";


}

