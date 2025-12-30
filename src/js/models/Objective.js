export class Objective{
    constructor(id,type,objectiveName, montant, motif, icon, dateDebut, auteur, montantAtteint, dateFin, color){
        this.id= id;
        this.type= type;
        this.objectiveName= objectiveName;
        this.montant= montant;
        this.motif= motif;
        this.icon= icon;
        this.dateDebut= dateDebut;
        this.auteur= auteur;
        this.montantAtteint= montantAtteint;
        this.dateFin= dateFin;
        this.color= color;
    }

    toObject(){
        return {
            'id': this.id,
            'type': this.type,
            'objectiveName': this.objectiveName,
            'montant': this.montant,
            'motif': this.motif,
            'icon': this.icon,
            'dateDebut': this.dateDebut,
            'auteur': this.auteur,
            'montantAtteint': this.montantAtteint,
            'dateFin': this.dateFin,
            'color': this.color
        };
    }

    fromObject(object){
        this.id= object.id;
        this.type= object.type;
        this.objectiveName = object.objectiveName;
        this.montant= object.montant;
        this.motif= object.motif;
        this.icon= object.icon;
        this.dateDebut= object.dateDebut;
        this.auteur= object.auteur;
        this.montantAtteint= object.montantAtteint;
        this.dateFin= object.dateFin;
        this.color= object.color;
    }
}