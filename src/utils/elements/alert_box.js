import $ from 'jquery'

export function alertBox(title, content, buttons, clickDismisses){
    let alert_box= $("#alert-box");
    $("#alert-box-title").html(title);
    $("#alert-message").html(content);    
    $("#button_list").html("");
    for(let i in buttons){
        $("#button_list").append(`<button class="${buttons[i].style}" id="${buttons[i].label}-b-${i}">${buttons[i].label}</button>`);
        console.log(buttons[i].commandFunction);
        $(`#${buttons[i].label}-b-${i}`).on("click", buttons[i].commandFunction);
        if(clickDismisses){
            console.log(`#${buttons[i].label}-b-${i}`);
            $(`#${buttons[i].label}-b-${i}`).on("click", function(){
                console.log("clickDismisses alert");
                $("#alert-close").click();
            });
        }
    }
    
}