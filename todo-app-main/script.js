function addItem(event){
    event.preventDefault();
    let textInput = document.getElementById('todo-input');   
    db.collection("todo-items").add({
        text: textInput.value,
        status: "active" 
    })
    .then((docRef) => {
        console.log("Document written with ID: ", docRef.id);
    })
    .catch((error) => {
        console.error("Error adding document: ", error);
    });

    textInput.value = "";
}

function getItems(){
    db.collection("todo-items").onSnapshot((querySnapshot) => {
        let items = [];
        querySnapshot.forEach((doc) => {
            console.log(`${doc.id} => ${doc.data()}`);
            items.push({
                id: doc.id,
                ...doc.data()
            });
            console.log(items);
        });

        generateItems(items);
    });
}


function generateItems(items){
    let itemsHTML = "";
    items.forEach((item) => {
        itemsHTML += `
            <div class="todo-item">
                <div class="check">
                    <div data-id="${item.id}" class="checkmark ${item.status == "completed" ? "checked" : ""}">
                        <img src="./images/icon-check.svg" alt="">
                    </div>
                </div>
                <div class="todo-text ${item.status == "completed" ? "checked" : ""}">
                    ${item.text}
                </div>
            </div>
        `;
    });
    document.querySelector(".todo-items").innerHTML = itemsHTML;
    createEventListeners();
}
getItems();


function createEventListeners(){
    let todoCheckMarks = document.querySelectorAll(".todo-item .checkmark");
    todoCheckMarks.forEach((checkmark) => {
        checkmark.addEventListener("click", () => {
            markCompleted(checkmark.dataset.id);
        });
    });
}

function markCompleted(id){
    let item = db.collection("todo-items").doc(id);
    item.get().then((doc) => {
        if(doc.exists){
            let status = doc.data().status
            if(status == "active"){
                item.update({
                    status: "completed"
                });
            }else if(status == "completed"){
                item.update({
                    status: "active"
                });

            }

        }    
    });

}



function filterItems(filter) {
    db.collection("todo-items").onSnapshot((querySnapshot) => {
        let items = [];
        querySnapshot.forEach((doc) => {
            let itemData = doc.data();
            if (filter === "all" || (filter === "active" && itemData.status === "active") || (filter === "completed" && itemData.status === "completed")) {
                items.push({
                    id: doc.id,
                    ...itemData
                });
            }
        });
        generateItems(items);
    });
}

function clearCompleted() {
    db.collection("todo-items").where("status", "==", "completed").get()
        .then((querySnapshot) => {
            querySnapshot.forEach((doc) => {
                db.collection("todo-items").doc(doc.id).delete();
            });
        });
}

// Event listeners for filtering buttons
document.querySelector(".items-status").addEventListener("click", (event) => {
    if (event.target.textContent === "All") {
        filterItems("all");
    } else if (event.target.textContent === "Active") {
        filterItems("active");
    } else if (event.target.textContent === "Completed") {
        filterItems("completed");
    }
});

// Event listener for clearing completed tasks
document.querySelector(".items-clear").addEventListener("click", clearCompleted);

// Initial fetch of all items
getItems();
