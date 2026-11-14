// externals
import { Model, DataTypes, Deferrable } from "sequelize";

// utils
import restoreSequelizeAttributesOnClass from "../sequelizeModelHelpers";

// data access
import { sequelize } from "../connection";
import { BacklogItemDataModel } from "./BacklogItemDataModel";

export class BacklogItemTaskDataModel extends Model {
    public id!: string;
    public backlogitemId!: string;
    public friendlyId!: string | null;
    public title!: string;
    public hours!: number | null;
    public status!: string | null;
    public notes!: string | null;
    public startedAt!: Date | null;
    public finishedAt!: Date | null;
    readonly createdAt!: Date;
    readonly updatedAt!: Date;
    readonly version: number;
    constructor(...args) {
        super(...args);
        restoreSequelizeAttributesOnClass(new.target, this);
    }
}

BacklogItemTaskDataModel.init(
    {
        id: {
            type: DataTypes.STRING(32),
            primaryKey: true
        },
        backlogitemId: {
            type: DataTypes.STRING(32),
            allowNull: false,
            primaryKey: false,
            references: {
                model: "backlogitem",
                key: "id",
                deferrable: Deferrable.INITIALLY_DEFERRED as any
            },
            get: function () {
                return this.getDataValue("backlogitemId");
            }
        },
        friendlyId: {
            type: DataTypes.STRING(30),
            allowNull: true
        },
        title: {
            type: DataTypes.STRING(80),
            allowNull: false
        },
        hours: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true
        },
        status: {
            type: DataTypes.CHAR(1),
            allowNull: true
        },
        notes: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        startedAt: DataTypes.DATE,
        finishedAt: DataTypes.DATE
    },
    {
        modelName: "backlogitemtask",
        freezeTableName: true,
        paranoid: false,
        timestamps: true,
        version: true,
        sequelize
    }
);

BacklogItemTaskDataModel.belongsTo(BacklogItemDataModel);
BacklogItemDataModel.hasMany(BacklogItemTaskDataModel, { foreignKey: "backlogitemId" });
