(function () {
  "use strict";

  /*
   * ICoRD'27 Registration Calculator
   *
   * IMPORTANT:
   * This file is PUBLIC/client-side JavaScript.
   * NEVER put Razorpay Key Secret here.
   */

  /*
   * SAME DOMAIN:
   * const RAZORPAY_API_URL = "/api/create-razorpay-link";
   *
   * DIFFERENT DOMAIN:
   * replace with your Vercel API URL, e.g.
   * https://icord27-payment.vercel.app/api/create-razorpay-link
   */
  const RAZORPAY_API_URL = "/api/create-razorpay-link";

  const FEES = {
    bachelors: {
      international: {
        normal: 600,
        member: 540,
        descinMember: 592,
        descinMembership: 11,
        descinBundle: 603
      },
      indian: {
        normal: 8000,
        member: 7200,
        descinMember: 7200,
        descinMembership: 1000,
        descinBundle: 8200
      }
    },

    masters: {
      international: {
        normal: 600,
        member: 540,
        descinMember: 592,
        descinMembership: 16,
        descinBundle: 608
      },
      indian: {
        normal: 8000,
        member: 7200,
        descinMember: 7200,
        descinMembership: 1500,
        descinBundle: 8700
      }
    },

    phd_student: {
      international: {
        normal: 600,
        member: 540,
        descinMember: 592,
        descinMembership: 21,
        descinBundle: 613
      },
      indian: {
        normal: 8000,
        member: 7200,
        descinMember: 7200,
        descinMembership: 2000,
        descinBundle: 9200
      }
    },

    gov_without_phd: {
      international: {
        normal: 700,
        member: 630,
        descinMember: 688,
        descinMembership: 32,
        descinBundle: 720
      },
      indian: {
        normal: 11000,
        member: 9900,
        descinMember: 9900,
        descinMembership: 3000,
        descinBundle: 12900
      }
    },

    gov_with_phd: {
      international: {
        normal: 700,
        member: 630,
        descinMember: 688,
        descinMembership: 42,
        descinBundle: 730
      },
      indian: {
        normal: 11000,
        member: 9900,
        descinMember: 9900,
        descinMembership: 4000,
        descinBundle: 13900
      }
    },

    industry_without_phd: {
      international: {
        normal: 800,
        member: 720,
        descinMember: 785,
        descinMembership: 32,
        descinBundle: 817
      },
      indian: {
        normal: 14000,
        member: 12600,
        descinMember: 12600,
        descinMembership: 3000,
        descinBundle: 15600
      }
    },

    industry_with_phd: {
      international: {
        normal: 800,
        member: 720,
        descinMember: 785,
        descinMembership: 42,
        descinBundle: 827
      },
      indian: {
        normal: 14000,
        member: 12600,
        descinMember: 12600,
        descinMembership: 4000,
        descinBundle: 16600
      }
    }
  };

  const EXTRA_PAGE_FEE = {
    international: 50,
    indian: 1500
  };

  const LATE_FEE = {
    international: 50,
    indian: 500
  };

  const LATE_FEE_DATE = "2026-10-16";
  const DESCIN_DISCOUNT_VALID_THROUGH = "2027-01-10";

  const GST_RATE = 0.18;
  const CONVENIENCE_RATES = {
    indian: { razorpay: 0.022, sbcollect: 0 },
    international: { razorpay: 0.035 }
  };

  const affiliationNationality =
    document.getElementById("affiliationNationality");

  const papersSubmitted =
    document.getElementById("papersSubmitted");

  const registrationCategory =
    document.getElementById("registrationCategory");

  const existingMembership =
    document.getElementById("existingMembership");

  const descinValiditySection =
    document.getElementById("descinValiditySection");

  const descinMembershipValidTill =
    document.getElementById("descinMembershipValidTill");

  const reviewerCommittee =
    document.querySelectorAll(
      'input[name="reviewerCommittee"]'
    );

  const participantNationality =
    document.getElementById("participantNationality");

  const extraPages =
    document.getElementById("extraPages");

  const addDescinMembership =
    document.getElementById("addDescinMembership");

  const descinSection =
    document.getElementById("descinSection");

  const descinBuyLink =
    document.getElementById("descinBuyLink");

  const descinMembershipPrice =
    document.getElementById("descinMembershipPrice");

  const registrationFee =
    document.getElementById("registrationFee");

  const registrationFeeLabel =
    document.getElementById("registrationFeeLabel");

  const descinFee =
    document.getElementById("descinFee");

  const descinFeeRow =
    document.getElementById("descinFeeRow");

  const extraPagesFee =
    document.getElementById("extraPagesFee");

  const extraPagesFeeRow =
    document.getElementById("extraPagesFeeRow");

  const lateFee =
    document.getElementById("lateFee");

  const lateFeeRow =
    document.getElementById("lateFeeRow");

  const convenienceCharge =
    document.getElementById("convenienceCharge");

  const gstAmount =
    document.getElementById("gstAmount");

  const totalAmount =
    document.getElementById("totalAmount");

  const totalInput =
    document.getElementById("total");

  const paymentMethodSection =
    document.getElementById("paymentMethodSection");

  const paymentMethod =
    document.getElementById("paymentMethod");

  const paymentFeeNote =
    document.getElementById("paymentFeeNote");

  const wireTransferNotice =
    document.getElementById("wireTransferNotice");

  const gstRow =
    document.getElementById("gstRow");

  const convenienceChargeRow =
    document.getElementById("convenienceChargeRow");

  const payNowButton =
    document.getElementById("payNow");

  const payNowLabel =
    payNowButton.textContent.trim();


  function formatMoney(amount, nationality) {
    const currency =
      nationality === "international"
        ? "USD"
        : "INR";

    return currency + " " +
      Number(amount).toLocaleString(
        nationality === "international"
          ? "en-US"
          : "en-IN",
        {
          minimumFractionDigits: 0,
          maximumFractionDigits: 2
        }
      );
  }


  function getIndiaDateString() {
    return new Intl.DateTimeFormat(
      "en-CA",
      {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
      }
    ).format(new Date());
  }


  function isLateRegistration() {
    return getIndiaDateString() >= LATE_FEE_DATE;
  }


  function getReviewerSelected() {
    return document.querySelector(
      'input[name="reviewerCommittee"]:checked'
    )?.value === "yes";
  }


  function isMember(nationality) {
    const membership =
      existingMembership.value;

    return (
      membership === "drs" ||
      membership === "ds" ||
      (
        membership === "descin" &&
        nationality === "indian" &&
        hasValidDescinMembership()
      )
    );
  }


  function hasValidDescinMembership() {
    return existingMembership.value === "descin" &&
      participantNationality.value === "indian" &&
      descinMembershipValidTill.value >= DESCIN_DISCOUNT_VALID_THROUGH;
  }


  function getBaseFeeData(
    nationality,
    category
  ) {
    return (
      FEES?.[category]?.[nationality] ||
      null
    );
  }


  /*
   * No 2-paper cap.
   *
   * 1-2 papers  = 1 fee unit
   * 3-4 papers  = 2 fee units
   * 5-6 papers  = 3 fee units
   * etc.
   *
   * extraPages = number of papers
   * that exceed 10 pages.
   */
  function syncExtraPagesLimit() {
    const paperCount =
      Math.max(
        0,
        parseInt(
          papersSubmitted.value,
          10
        ) || 0
      );

    extraPages.max =
      String(paperCount);

    const current =
      Math.max(
        0,
        parseInt(
          extraPages.value,
          10
        ) || 0
      );

    if (current > paperCount) {
      extraPages.value =
        String(paperCount);
    }
  }


  function updateDescin() {
    const participantNat =
      participantNationality.value;

    const affiliation =
      affiliationNationality.value;

    let membership =
      existingMembership.value;

    const descinOption =
      existingMembership.querySelector(
        'option[value="descin"]'
      );

    if (participantNat !== "indian") {
      descinOption.disabled = true;

      if (membership === "descin") {
        existingMembership.value = "none";
        membership = "none";
      }
    } else {
      descinOption.disabled = false;
    }

    const hasExistingDescinMembership =
      membership === "descin";

    descinValiditySection.style.display =
      hasExistingDescinMembership ? "block" : "none";

    if (!hasExistingDescinMembership) {
      descinMembershipValidTill.value = "";
    }

    const canAddDescinMembership =
      participantNat === "indian" &&
      (affiliation === "indian" || affiliation === "international") &&
      !hasValidDescinMembership();

    if (canAddDescinMembership) {
      descinSection.style.display =
        "block";

      descinBuyLink.style.display =
        "inline";
    } else {
      descinSection.style.display =
        "none";

      addDescinMembership.checked =
        false;
    }

    updateDescinMembershipPrice();
  }


  function updateDescinMembershipPrice() {
    const category =
      registrationCategory.value;

    const nationality =
      affiliationNationality.value;

    if (!category || !["indian", "international"].includes(nationality)) {
      descinMembershipPrice.textContent =
        "";

      return;
    }

    const feeData =
      getBaseFeeData(
        nationality,
        category
      );

    if (
      !feeData ||
      !feeData.descinMembership
    ) {
      descinMembershipPrice.textContent =
        "";

      return;
    }

    if (nationality === "indian") {
      const total =
        feeData.descinMembership * (1 + GST_RATE);

      descinMembershipPrice.textContent =
        "INR " +
        Math.round(total).toLocaleString("en-IN") +
        " total";
    } else {
      descinMembershipPrice.textContent =
        "$" + feeData.descinMembership + " total";
    }
  }


  function updatePaymentMethods() {
    const nationality = affiliationNationality.value;
    const hasAffiliationNationality =
      nationality === "indian" || nationality === "international";

    paymentMethodSection.style.display =
      hasAffiliationNationality ? "block" : "none";
    paymentMethod.value = "";
    wireTransferNotice.style.display = "none";

    Array.from(paymentMethod.options).forEach(function (option) {
      if (!option.value) return;

      option.hidden = !hasAffiliationNationality ||
        (nationality === "international" && option.value === "sbcollect");
    });

    if (nationality === "indian") {
      paymentFeeNote.innerHTML =
        "Razorpay convenience fee: 2.2%." +
        "<br>" +
        "SB Collect may add a nominal convenience fee." +
        "<br>" +
        "Wire transfer fee to be borne by the participant.";
      paymentFeeNote.style.display = "block";
    } else if (nationality === "international") {
      paymentFeeNote.innerHTML =
        "Razorpay convenience fee: 3.5%." +
        "<br>" +
        "Wire transfer fee to be borne by the participant.";
      paymentFeeNote.style.display = "block";
    } else {
      paymentFeeNote.textContent = "";
      paymentFeeNote.style.display = "none";
    }

    updateSelectedPaymentMethod();
  }


  function updateSelectedPaymentMethod() {
    const isWireTransfer =
      paymentMethod.value === "wire_transfer";

    payNowButton.style.display =
      isWireTransfer ? "none" : "";

    wireTransferNotice.style.display =
      isWireTransfer ? "block" : "none";
  }


  function calculateTotal() {
    const nationality =
      affiliationNationality.value;

    const category =
      registrationCategory.value;

    const membership =
      existingMembership.value;

    const paperCount =
      Math.max(
        0,
        parseInt(
          papersSubmitted.value,
          10
        ) || 0
      );

    const registrationCount =
      Math.max(
        1,
        Math.ceil(
          paperCount / 2
        )
      );

    const papersOver10Pages =
      Math.max(
        0,
        parseInt(
          extraPages.value,
          10
        ) || 0
      );


    if (!nationality || !category) {
      registrationFee.textContent = "0";
      descinFee.textContent = "0";
      extraPagesFee.textContent = "0";
      lateFee.textContent = "0";
      gstAmount.textContent = "0";
      convenienceCharge.textContent = "0";
      totalAmount.textContent = "0";
      totalInput.value = "0";

      descinFeeRow.style.display =
        "none";

      extraPagesFeeRow.style.display =
        "none";

      lateFeeRow.style.display =
        "none";

      gstRow.style.display =
        "none";

      convenienceChargeRow.style.display =
        "none";

      updateDescinMembershipPrice();

      return;
    }


    const feeData =
      getBaseFeeData(
        nationality,
        category
      );

    if (!feeData) return;


    const addingDescinMembership =
      (nationality === "indian" || nationality === "international") &&
      addDescinMembership.checked &&
      !hasValidDescinMembership();


    let baseFee;


    if (addingDescinMembership) {

      baseFee =
        feeData.descinBundle +
        (
          registrationCount - 1
        ) *
        feeData.descinMember;

      descinFee.textContent =
        formatMoney(
          feeData.descinMembership,
          nationality
        ) +
        (nationality === "indian" ? " + GST" : "");

      descinFeeRow.style.display =
        "table-row";

    } else {

      if (
        hasValidDescinMembership() &&
        nationality === "international"
      ) {
        baseFee =
          feeData.descinMember *
          registrationCount;
      } else {
        baseFee =
          (
            isMember(nationality)
              ? feeData.member
              : feeData.normal
          ) *
          registrationCount;
      }

      descinFeeRow.style.display =
        "none";
    }


    const extraPageAmount =
      papersOver10Pages *
      EXTRA_PAGE_FEE[nationality];


    if (papersOver10Pages > 0) {
      extraPagesFee.textContent =
        formatMoney(
          extraPageAmount,
          nationality
        );

      extraPagesFeeRow.style.display =
        "table-row";
    } else {
      extraPagesFeeRow.style.display =
        "none";
    }


    let lateFeeAmount = 0;

    if (isLateRegistration()) {

      lateFeeAmount =
        LATE_FEE[nationality] *
        registrationCount;

      lateFee.textContent =
        formatMoney(
          lateFeeAmount,
          nationality
        );

      lateFeeRow.style.display =
        "table-row";

    } else {
      lateFeeRow.style.display =
        "none";
    }


    const subtotal =
      baseFee +
      extraPageAmount +
      lateFeeAmount;


    const gst =
      nationality === "indian"
        ? subtotal * GST_RATE
        : 0;


    const convenienceRate =
      CONVENIENCE_RATES[nationality][paymentMethod.value] || 0;

    const convenienceAmount =
      (subtotal + gst) * convenienceRate;

    gstRow.style.display =
      gst > 0 ? "table-row" : "none";

    convenienceChargeRow.style.display =
      convenienceAmount > 0 ? "table-row" : "none";


    const total =
      Math.round(
        subtotal +
        gst +
        convenienceAmount
      );


    registrationFee.textContent =
      formatMoney(
        baseFee,
        nationality
      );


          feeData.descinMember;
      "Base Registration Fee (" +
      registrationCount +
      (
        registrationCount === 1
          ? " fee unit)"
          : " fee units)"
      );


    extraPagesFee.textContent =
      formatMoney(
        extraPageAmount,
        nationality
      );


    convenienceCharge.textContent =
      formatMoney(
        convenienceAmount,
        nationality
      );


    gstAmount.textContent =
      formatMoney(
        gst,
        nationality
      );


    totalAmount.textContent =
      formatMoney(
        total,
        nationality
      );


    /*
     * This is ONLY for displaying
     * the calculator's amount.
     *
     * It is NOT sent as the trusted
     * payment amount.
     */
    totalInput.value =
      total.toFixed(2);


    updateDescinMembershipPrice();
  }


  affiliationNationality.addEventListener(
    "change",
    function () {
      updatePaymentMethods();
      updateDescin();
      calculateTotal();
    }
  );


  registrationCategory.addEventListener(
    "change",
    function () {
      updateDescinMembershipPrice();
      calculateTotal();
    }
  );


  existingMembership.addEventListener(
    "change",
    function () {
      updateDescin();
      calculateTotal();
    }
  );


  descinMembershipValidTill.addEventListener(
    "change",
    function () {
      updateDescin();
      calculateTotal();
    }
  );


  reviewerCommittee.forEach(
    function (radio) {
      radio.addEventListener(
        "change",
        calculateTotal
      );
    }
  );


  papersSubmitted.addEventListener(
    "input",
    function () {

      this.value =
        Math.max(
          0,
          parseInt(
            this.value,
            10
          ) || 0
        );

      syncExtraPagesLimit();
      calculateTotal();
    }
  );


  extraPages.addEventListener(
    "input",
    function () {

      syncExtraPagesLimit();

      const max =
        parseInt(
          this.max,
          10
        ) || 0;

      this.value =
        Math.min(
          max,
          Math.max(
            0,
            parseInt(
              this.value,
              10
            ) || 0
          )
        );

      calculateTotal();
    }
  );


  addDescinMembership.addEventListener(
    "change",
    calculateTotal
  );


  participantNationality.addEventListener(
    "change",
    function () {
      updateDescin();
      calculateTotal();
    }
  );


  paymentMethod.addEventListener(
    "change",
    function () {
      updateSelectedPaymentMethod();
      calculateTotal();
    }
  );


  /*
   * PAY NOW
   */
  payNowButton
    .addEventListener(
      "click",
      async function () {

        const button = this;


        const name =
          document
            .getElementById(
              "participantName"
            )
            .value
            .trim();


        const affiliation =
          document
            .getElementById(
              "affiliation"
            )
            .value
            .trim();


        const participantNationalityValue =
          participantNationality.value;


        const selectedPaymentMethod =
          paymentMethod.value;


        const paperCount =
          Math.max(
            0,
            parseInt(
              papersSubmitted.value,
              10
            ) || 0
          );


        const papersOver10Pages =
          Math.max(
            0,
            parseInt(
              extraPages.value,
              10
            ) || 0
          );


        if (!name) {
          alert(
            "Please enter the participant name."
          );
          return;
        }


        if (!participantNationalityValue) {
          alert(
            "Please select participant nationality."
          );
          return;
        }


        if (!affiliation) {
          alert(
            "Please enter the affiliation / organisation."
          );
          return;
        }


        if (!affiliationNationality.value) {
          alert(
            "Please select the nationality of the affiliation."
          );
          return;
        }


        if (!registrationCategory.value) {
          alert(
            "Please select a registration category."
          );
          return;
        }


        if (
          existingMembership.value === "descin" &&
          !descinMembershipValidTill.value
        ) {
          alert(
            "Please enter the validity date for your DeScIn membership."
          );
          descinMembershipValidTill.focus();
          return;
        }


        if (!selectedPaymentMethod) {
          alert(
            "Please select a payment method."
          );
          return;
        }


        if (
          papersOver10Pages >
          paperCount
        ) {
          alert(
            "The number of papers exceeding 10 pages " +
            "cannot exceed the number of papers submitted."
          );
          return;
        }


        /*
         * SBI Collect:
         * keep existing redirect.
         */
        if (
          selectedPaymentMethod ===
          "sbcollect"
        ) {
           window.open(
    "https://sbcollect.sbi.bank.in/sbicollect/icollecthome.htm?corpID=6809560",
    "_blank"
  );


          return;
        }


        if (
          selectedPaymentMethod !==
          "razorpay"
        ) {
          return;
        }


        /*
         * Notice:
         * NO amount is sent.
         *
         * We send the user's selections.
         * The backend calculates the amount.
         */
        const paymentData = {

          name: name,

          affiliation:
            affiliation,

          participantNationality:
            participantNationalityValue,

          affiliationNationality:
            affiliationNationality.value,

          category:
            registrationCategory.value,

          existingMembership:
            existingMembership.value,

          descinMembershipValidTill:
            descinMembershipValidTill.value,

          papersSubmitted:
            paperCount,

          papersOver10Pages:
            papersOver10Pages,

          addDescinMembership:
            addDescinMembership.checked,

          paymentMethod:
            selectedPaymentMethod,

          reviewerCommittee:
            getReviewerSelected()
        };


        button.disabled = true;

        const originalText =
          button.textContent;

        button.textContent =
          "Creating Payment...";


        try {

          const response =
            await fetch(
              RAZORPAY_API_URL,
              {
                method: "POST",

                headers: {
                  "Content-Type":
                    "application/json"
                },

                body:
                  JSON.stringify(
                    paymentData
                  )
              }
            );


          let result = {};

          try {
            result =
              await response.json();
          } catch (e) {
            throw new Error(
              "The payment server returned an invalid response."
            );
          }


          if (
            !response.ok ||
            !result.short_url
          ) {
            throw new Error(
              result.error ||
              "Unable to create the Razorpay payment link."
            );
          }


          /*
           * Razorpay has created the
           * correct amount server-side.
           */
          window.location.href =
            result.short_url;


        } catch (error) {

          console.error(
            "Razorpay integration error:",
            error
          );

          alert(
            error.message ||
            "Unable to start the Razorpay payment. Please try again."
          );

          button.disabled = false;
          button.textContent =
            originalText;
        }

      }
    );

  window.addEventListener(
    "pageshow",
    function () {
      payNowButton.disabled = false;
      payNowButton.textContent = payNowLabel;
      updateSelectedPaymentMethod();
    }
  );


  updatePaymentMethods();
  updateDescin();
  syncExtraPagesLimit();
  calculateTotal();

  window.calculateTotal = calculateTotal;

})();