class User {
    constructor(id, name, firstname, password, avatar, balance) {
        this.id= id;
        this.name= name;
        this.firstname= firstname;
        this.password= password;
        this.avatar= avatar;
        this.balance= balance;
    }

    toObject(){
        return {
          'id': this.id,
          'name': this.name,
          'firstname': this.firstname,
          'password': this.password,
          'avatar': this.avatar,
          'balance': this.balance
        };
    }

    fromObject(object){
        this.id= object.id;
        this.name= object.name;
        this.firstname= object.firstname;
        this.password= object.password;
        this.avatar= object.avatar;
        this.balance= object.balance;
    }
}