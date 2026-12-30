import User from "./User";
import Employee from "./Employee";
import Company from "./Company";

// One client can have many employees
User.hasMany(Employee, {
    foreignKey: "clientId",
    as: "employees"
});

// Every employee belongs to one client
Employee.belongsTo(User, {
    foreignKey: "clientId",
    as: "client"
});

// User - Company Association
User.hasMany(Company, {
    foreignKey: "clientId",
    as: "companies"
});

Company.belongsTo(User, {
    foreignKey: "clientId",
    as: "client"
});

// Company - Employee Association
Company.hasMany(Employee, {
    foreignKey: "companyId",
    as: "employees"
});

Employee.belongsTo(Company, {
    foreignKey: "companyId",
    as: "company"
});