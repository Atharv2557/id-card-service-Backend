interface IdCardData {
    employeeName: string;
    fatherName: string;
    designation: string;
    gender: string;
    beltNumber?: string | null;
    dateOfBirth: string;
    dateOfJoining: string;
    mobileNumber: string;
    employeePhoto: string;
    companyName: string;
    companyLogo: string;
    companyAddress: string;
    companyContact: string;
    authorityName: string;
    authorityDesignation: string;
    authoritySignature: string;
}

const escapeHtml = (value: string) => {
    return value.replace(/[&<>"']/g, (char) => {
        const entities: Record<string, string> = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[char];
    });
};

// Convert YYYY-MM-DD into DD-MM-YYYY
const formatDate = (date: string) => {
    if (!date) return "";

    const parts = date.split("-");

    if (parts.length !== 3) return escapeHtml(date);

    return `${parts[2]}-${parts[1]}-${parts[0]}`;
};

const idCardTemplate = (data: IdCardData) => {

    const companyLines = splitCompanyName(data.companyName);

    return `
    <!DOCTYPE html>
    <html lang="en">

    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">

        <title>Security Identity Card</title>

        <style>

            * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
            }

            body {
                background: #eeeeee;
                min-height: 100vh;
                display: flex;
                justify-content: center;
                align-items: center;
                font-family: Arial, sans-serif;
            }

         @page {
    size: 53.98mm 85.60mm;
    margin: 0;
}

html,
body {
    width: 53.98mm;
    height: 85.60mm;
    margin: 0;
    padding: 0;
    overflow: hidden;
}

body {
    background: white;
    display: flex;
    justify-content: center;
    align-items: center;
    font-family: Arial, sans-serif;
}

.id-card {
    width: 309px;
    height: 510px;
    background: white;
    position: relative;
    overflow: hidden;
    border: 1px solid #cccccc;
    padding-bottom: 5px;

    transform: scale(0.6336);
    transform-origin: center center;
    flex-shrink: 0;
}

 .header {
    height: 132px;
    width: 100%;
    display: flex;
    align-items: flex-start;
    justify-content: flex-start;
    padding: 30px 8px 0px 8px;
    gap: 6px;
}

.logo {
    width: 65px;
    height: 65px;
    flex-shrink: 0;
    margin-top: 5px;
}

.logo img {
    width: 100%;
    height: 100%;
    object-fit: contain;
}

.company-info {
    flex: 1;
    min-width: 0;
    text-align: center;
    color: #c6283d;
    padding-top: 0;
}

.company-info h1 {
    width: 100%;
    font-family: "Arial Black", Arial, sans-serif;
    font-size: 27px;
    line-height: 30px;
    font-weight: 900;
    letter-spacing: -0.8px;
    text-transform: uppercase;
    white-space: nowrap;
    margin: 0;
}

.company-info h2 {
    width: 100%;
    font-family: "Arial Black", Arial, sans-serif;
    font-size: 23px;
    line-height: 27px;
    font-weight: 900;
    letter-spacing: -0.7px;
    text-transform: uppercase;
    white-space: nowrap;
    margin: 0;
}

.company-info p {
    font-size: 13px;
    line-height: 17px;
    color: #303b70;
    font-style: italic;
    margin-top: 2px;
    white-space: nowrap;
}



            .card-title {
                height: 26px;
                width: 100%;
                background: #343d82;
                color: white;
                text-align: center;
                font-size: 21px;
                font-weight: bold;
                line-height: 26px;
                // margin-bottom: 6px;
                // top
            }

            .photo-section {
                width: 99px;
                height: 126px;
                margin: 10px auto 6px;
                border: 2px solid #333;
                overflow: hidden;
            }

            .photo-section img {
                width: 100%;
                height: 100%;
                object-fit: cover;
            }

            .employee-info {
                text-align: center;
                color: #3648a1;
                line-height: 18px;
                font-size: 14px;
                font-weight: 600;
            }

            .employee-name {
                color: #c6283d;
                font-size: 20px;
                font-weight: 900;
                margin-bottom: 1px;
            }

            .designation {
                font-weight: bold;
            }

            .belt-number {
                font-size: 15px;
                font-weight: 900;
            }

            /* Authority */

           .authority-signature {
    position: absolute;
    right: 15px;
    bottom: 68px;
    width: 90px;
    height: 32px;
    object-fit: contain;
}

.authority {
    position: absolute;
    right: 12px;
    bottom: 52px;
    font-size: 11px;
    font-weight: bold;
    color: #303b70;
}


.footer {
    position: absolute;
    bottom: 5px;
    left: 10px;
    right: 10px;
    border-top: 2px solid #777;
    padding-top: 3px;
    text-align: center;
    color: #303b70;
    font-size: 10px;
    line-height: 13px;
}

.footer strong {
    color: #c6283d;
}

        </style>
    </head>

    <body>

        <div class="id-card">

            <!-- Company Header -->

            <header class="header">

                <div class="logo">
                    ${data.companyLogo
                        ? `<img src="${data.companyLogo}" alt="Company Logo">`
                        : ""
                    }
                </div>

              <div class="company-info">

    <h1>${escapeHtml(companyLines.firstLine)}</h1>

    <h2>${escapeHtml(companyLines.secondLine)}</h2>

    <p>Total Security Solution Provider</p>

</div>

            </header>


            <!-- Card Title -->

            <div class="card-title">
                IDENTITY CARD
            </div>


            <!-- Employee Photo -->

            <div class="photo-section">

                <img
                    src="${data.employeePhoto}"
                    alt="Employee Photo"
                >

            </div>


            <!-- Employee Details -->

            <section class="employee-info">

                <h2 class="employee-name">
                    ${escapeHtml(data.employeeName)}
                </h2>

                <p>
                    S/O Sh. ${escapeHtml(data.fatherName)}
                </p>

                <p class="designation">
                    ${escapeHtml(data.designation)}
                </p>

                ${data.beltNumber?.trim() ? `
                    <p class="belt-number">
                        Belt No. : ${escapeHtml(data.beltNumber)}
                    </p>
                ` : ""}

                <p>
                    DOB : ${formatDate(data.dateOfBirth)}
                </p>

                <p>
                    DOJ : ${formatDate(data.dateOfJoining)}
                </p>

                <p>
                    Mob. : ${escapeHtml(data.mobileNumber)}
                </p>

            </section>


            <!-- Authority -->

           ${data.authoritySignature ? `
    <img
        class="authority-signature"
        src="${data.authoritySignature}"
        alt="Authority Signature"
    >
` : ""}

<div class="authority">
    Issuing Authority
</div>


            <!-- Company Footer -->

            <footer class="footer">

                <p>
                    <strong>Add. :</strong>
                    ${escapeHtml(data.companyAddress)}
                </p>

                <p>
                    Tel. : ${escapeHtml(data.companyContact)}
                </p>

            </footer>

        </div>

    </body>
    </html>
    `;
};

const splitCompanyName = (name: string) => {
    const words = name.trim().split(/\s+/);

    return {
        firstLine: words.slice(0, 2).join(" "),
        secondLine: words.slice(2).join(" ")
    };
};


export default idCardTemplate;