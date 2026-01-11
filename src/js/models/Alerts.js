export class Alert{
    constructor(id,, type, message, date, destinataire, vu){
        this.id= id;
        this.type= type;
        this.message= message;
        this.date= date;
        this.destinataire= destinataire;
        this.vu= vu;
    }

    toObjobect(){
        return{
            'id': this.id,
            'type': this.type,
            'message': this.message,
            'date': this.date,
            'destinataire': this.destinataire,
            'vu': this.vu
        }
    }

    fromObject(object){
        this.id= object.id;
        this.type= object.type;
        this.message= object.message;
        this.date= object.date;
        this.destinataire= object.destinataire;
        this.vu= object.vu;
    }
}