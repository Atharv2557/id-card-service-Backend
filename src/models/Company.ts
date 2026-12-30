import {
    Model,
    DataTypes,
    InferAttributes,
    InferCreationAttributes,
    CreationOptional
} from "sequelize";

import sequelize from "../config/database";

class Company extends Model<
    InferAttributes<Company, { omit: "createdAt" | "updatedAt" }>,
    InferCreationAttributes<Company, { omit: "createdAt" | "updatedAt" }>
> {
    declare id: CreationOptional<number>;

     declare clientId: number;
   
    declare companyName: string;
    declare logo: CreationOptional<string | null>;
    declare address: string | null;
    declare contactNumber: string | null;
    declare email: string | null;

    declare authorityName: string | null;
    declare authorityDesignation: string | null;
    declare signature: CreationOptional<string | null>;

    declare isActive: CreationOptional<boolean>;
   

    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date>;
}

Company.init(
    {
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


        companyName: {
            type: DataTypes.STRING(150),
            allowNull: false,
            unique: true
        },

        logo: {
            type: DataTypes.STRING,
            allowNull: true
        },

        address: {
            type: DataTypes.TEXT,
            allowNull: true
        },

        contactNumber: {
            type: DataTypes.STRING(15),
            allowNull: true
        },

        email: {
            type: DataTypes.STRING(150),
            allowNull: true
        },

        authorityName: {
            type: DataTypes.STRING(100),
            allowNull: true
        },

        

        authorityDesignation: {
            type: DataTypes.STRING(100),
            allowNull: true
        },

        signature: {
            type: DataTypes.STRING,
            allowNull: true
        },

        isActive: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true
        }
    },
    {
        sequelize,
        tableName: "companies",
        timestamps: true
    }
);

export default Company;