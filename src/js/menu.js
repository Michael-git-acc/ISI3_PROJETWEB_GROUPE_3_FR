import $ from 'jquery'

class MenuItem{
    constructor(name, icon, selectedIcon){
        this.name= name;
        this.icon= icon;
        this.selectedIcon= selectedIcon; 
    }
}

let pages=["../dashboard/dashboard.html","../transaction/transaction.html","../spare_objectives/spare_objectives.html","../loans_debts/loans_debts.html","../profile/profile_page.html"];
var selectedMenu=pages.indexOf("../" + window.location.pathname.split("/")[2] + "/" + window.location.pathname.split("/")[3]);
console.log("selectedMenu "+ selectedMenu);
export function displayMenu(){

    let menuItems= [
        new MenuItem(
            "Dashboard",
            "bi bi-bar-chart",
            "bi bi-bar-chart-fill",
        ),
        new MenuItem(
            "Transactions",
            "bi bi-cash-stack",
            "bi bi-cash-stack"
        ),
        new MenuItem(
            "Savings",
            "bi bi-piggy-bank",
            "bi bi-piggy-bank-fill"
        ),
        new MenuItem(
            "Loans",
            "bi bi-wallet2",
            "bi bi-wallet2"
        ),
        new MenuItem(
            "Profile",
            "bi bi-person",
            "bi bi-person-fill"
        )
    ];
    
    let menu= $('#menu');
    for(let i in menuItems){
        let menuItem=document.createElement("div");
        menuItem.setAttribute("class", `col text-center ps-md-4 py-md-1 menu-item ${selectedMenu==i?"selected-menu-item":""}`);
        menuItem.setAttribute("id",`${menuItems[i].name}-menu-item`);
        menuItem.innerHTML=`
        <div class="row" >
            <div class="col-md-1">
                <i class="${selectedMenu == i ? menuItems[i].selectedIcon : menuItems[i].icon}" id="${menuItems[i].name}-icon"></i>
            </div>
            <div class="col text-md-start">
                ${menuItems[i].name} 
            </div>
        </div>`;
        menuItem.addEventListener("click",function(){
            window.location.href = pages[i]
            // document.getElementById(`${menuItems[selectedMenu].name}-menu-item`).classList.toggle("selected-menu-item");
            // if(selectedMenu != i){
            //     document.getElementById(`${menuItems[selectedMenu].name}-icon`).setAttribute("class", menuItems[selectedMenu].icon);
            //     document.getElementById(`${menuItems[i].name}-icon`).setAttribute("class",menuItems[i].selectedIcon);

            // }
            // selectedMenu = i;
            // document.getElementById(`${menuItems[i].name}-menu-item`).classList.toggle("selected-menu-item");
            // console.log("click on",i);
        });
        menu.append(menuItem);
    }
    
}