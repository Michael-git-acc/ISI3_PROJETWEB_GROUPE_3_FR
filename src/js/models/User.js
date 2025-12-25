export class User {
    constructor(id, name, firstname, email, password, avatar, balance) {
        this.id= id;
        this.name= name;
        this.firstname= firstname;
        this.email= email;
        this.password= password;
        this.avatar= avatar;
        this.balance= balance;
    }

    toObject(){
        return {
          'id': this.id,
          'name': this.name,
          'firstname': this.firstname,
          'email': this.email,
          'password': this.password,
          'avatar': this.avatar,
          'balance': this.balance
        };
    }

    fromObject(object){
        this.id= object.id;
        this.name= object.name;
        this.firstname= object.firstname;
        this.email= object.email;
        this.password= object.password;
        this.avatar= object.avatar;
        this.balance= object.balance;
    }
}