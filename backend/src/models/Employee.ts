import {
    Model,
    DataTypes,
    InferAttributes,
    InferCreationAttributes,
    CreationOptional
} from "sequelize";

import sequelize from "../config/database";

class Employee extends Model<
    InferAttributes<Employee, { omit: "createdAt" | "updatedAt" }>,
    InferCreationAttributes<Employee, { omit: "createdAt" | "updatedAt" }>
> {
    declare id: CreationOptional<number>;

    declare clientId: number;
    declare companyId: number;

    declare employeeName: string;
    declare fatherName: string;
    declare designation: string;
    declare gender: string;
    declare beltNumber: string | null;
    declare dateOfBirth: string;
    declare dateOfJoining: string;
    declare mobileNumber: string;
    declare photo: string;

    // ID Card fields
    declare idCardFileName: string | null;
    declare idCardGeneratedAt: Date | null;

    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date>;
}

Employee.init({
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },

    clientId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: "users",
            key: "id"
        },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT"
    },

    companyId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: "companies",
            key: "id"
        },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT"
    },

    employeeName: {
        type: DataTypes.STRING(100),
        allowNull: false
    },

    fatherName: {
        type: DataTypes.STRING(100),
        allowNull: false
    },

    designation: {
        type: DataTypes.STRING(100),
        allowNull: false
    },

    gender: {
        type: DataTypes.STRING(20),
        allowNull: false
    },

    beltNumber: {
        type: DataTypes.STRING(50),
        allowNull: true,
        defaultValue: null
    },

    dateOfBirth: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },

    dateOfJoining: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },

    mobileNumber: {
        type: DataTypes.STRING(15),
        allowNull: false
    },

    photo: {
        type: DataTypes.STRING,
        allowNull: false
    },

    idCardFileName: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: null
    },

    idCardGeneratedAt: {
        type: DataTypes.DATE,
        allowNull: true,
        defaultValue: null
    }

}, {
    sequelize,
    tableName: "employees",
    timestamps: true
});

export default Employee;