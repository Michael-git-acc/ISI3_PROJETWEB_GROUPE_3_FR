export function truncate(x,n){
    let a= x - Math.floor(x);
    let b= Math.floor(a*Math.pow(10,n));
    return Math.floor(x)+(b/Math.pow(10,n)); 
}

export function isNumber(x){
    return !isNaN(x);
}