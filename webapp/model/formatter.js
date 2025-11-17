sap.ui.define([], function () {
    "use strict";
    return {
        dateFormat: function (tarih) {
            if (tarih !== "" && tarih !== undefined) {
                var year = tarih.slice(0, 4);
                var month = tarih.slice(4, 6);
                var day = tarih.slice(6, 8);

                return day + "." + month + "." + year
            } else {
                return
            }

        },

        hourFormat: function (saat) {
            if (saat !== "" && saat !== undefined) {
                var hour = saat.slice(0, 2);
                var min = saat.slice(2, 4);
                var sec = saat.slice(4, 6);

                return hour + ":" + min + ":" + sec
            } else {
                return
            }

        },

        tutarFormat: function (tutar) {
            if (tutar !== "" && tutar !== undefined) {
                var tamTutar = tutar.split(".")[0];
                var kusuratTutar = tutar.split(".")[1];
                var format = Intl.NumberFormat('tr-TR')
                var formatted = format.format(tamTutar);

                tutar = formatted + "," + kusuratTutar;
                return tutar;

            } else {
                return
            }
        },

        masrafSahibi:function(masrafSahibi){
            if(masrafSahibi==="01"){
                return "KENDİSİ";
            }else if(masrafSahibi==="02"){
                return "BASKASI";
            }else {
                return "";
            }
        }

    };
});
