import ApplicationDetails from "./ApplicationDetails";

function ApplicationSummary() {
    const candidateName = "Amit Sharma";
    const jobTitle = "MERN Stack Developer";
    const company = "Tech Solutions";
    const applicationStatus = "Under Review";

    return (
        <div>
            <ApplicationDetails
                candidateName={candidateName}
                jobTitle={jobTitle}
                company={company}
                applicationStatus={applicationStatus}
            />
        </div>
    );
}

export default ApplicationSummary;