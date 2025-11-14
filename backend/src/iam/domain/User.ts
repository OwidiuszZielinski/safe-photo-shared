type UserData = {
  id: string;
  email: string;
  username: string;
  firstName: string;
  lastName: string;
  roles: string[];
};

export class User {
  public readonly id: string;
  public readonly email: string;
  public readonly username: string;
  public readonly firstName: string;
  public readonly lastName: string;
  public readonly roles: string[];

  constructor(data: UserData) {
    this.id = data.id;
    this.email = data.email;
    this.username = data.username;
    this.firstName = data.firstName;
    this.lastName = data.lastName;
    this.roles = data.roles;
  }
}
