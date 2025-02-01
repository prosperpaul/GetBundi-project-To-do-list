

const firebaseConfig = {
  apiKey: "AIzaSyAWcpTB0gCcSdjGzF13Qs5-tbOto5N4qYg",
  authDomain: "todo-live-b94b8.firebaseapp.com",
  projectId: "todo-live-b94b8",
  storageBucket: "todo-live-b94b8.firebasestorage.app",
  messagingSenderId: "820598963315",
  appId: "1:820598963315:web:46bbd949dff3fd5c697e06",
  measurementId: "G-DS99SWRW7E"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);


// Initialize Cloud Firestore and get a reference to the service
const db = firebase.firestore();
