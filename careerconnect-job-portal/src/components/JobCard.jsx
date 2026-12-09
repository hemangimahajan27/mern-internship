import SkillBadge from "./SkillBadge";
import CompanyInfo from "./CompanyInfo";
import ApplyButton from "./ApplyButton";

const JobCard = ({ job, onApply }) => (
  <article className="job-card">
    <div className="job-card-top">
      <div>
        <h3>{job.title}</h3>
        <CompanyInfo company={job.company} location={job.location} />
      </div>
      {job.featured && <span className="featured-badge">Featured</span>}
    </div>
    <div className="job-details">
      <span>₹ {job.salary}</span>
      <span>◷ {job.experience}</span>
      <span>▣ {job.employmentType}</span>
    </div>
    <div className="skills-container">
      {job.skills.map((skill) => <SkillBadge key={skill} skill={skill} />)}
    </div>
    <ApplyButton onApply={() => onApply(job.title, job.company)} />
  </article>
);
export default JobCard;
