sap.ui.define([
	"sap/ui/base/ManagedObject",
	"sap/ui/core/Fragment",
	"sap/ui/model/json/JSONModel",
	"sap/m/MessageBox"
], function(
	ManagedObject,
	Fragment,
	JSONModel,
	MessageBox
) {
	"use strict";

	return ManagedObject.extend("com.golive.goexpenseonay.controller.BelgelerDialog", {
		
		constructor: function(oView) {

			this._oView = oView;
			this._initModel();
		}
		


	});
});