import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Onboarding() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '', age: '', email: '', phone: '',
    degree: '', year: '', specialization: '', gradYear: '', domain: '',
    type: 'fresher', // or experienced
    aimingRole: '', aimingCompany: '', currentDesignation: ''
  });

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const nextStep = () => {
    if (step === 1) setStep(2);
    else if (step === 2) setStep(3);
    else navigate('/dashboard');
  };

  return (
    <div className="container flex-center" style={{ minHeight: '80vh' }}>
      <div className="glass-panel" style={{ padding: '40px', width: '100%', maxWidth: '600px' }}>
        
        {/* Step 1: Basic Info */}
        {step === 1 && (
           <div>
             <h2 style={{ marginBottom: '24px' }}>Let's get to know you</h2>
             <div style={{ display: 'grid', gap: '16px' }}>
               <input type="text" name="name" placeholder="Full Name" onChange={handleChange} className="input-field" />
               <input type="email" name="email" placeholder="Email" onChange={handleChange} className="input-field" />
               <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <input type="number" name="age" placeholder="Age" min="16" max="99" onChange={handleChange} className="input-field" />
                  <input type="tel" name="phone" placeholder="Phone (Optional)" onChange={handleChange} className="input-field" />
               </div>
               <button className="button-primary" style={{ marginTop: '16px' }} onClick={nextStep}>Next step</button>
             </div>
           </div>
        )}

        {/* Step 2: Path Selection & Education */}
        {step === 2 && (
           <div>
             <h2 style={{ marginBottom: '24px' }}>Educational Background</h2>
             <div style={{ display: 'grid', gap: '16px' }}>
               <input type="text" name="degree" placeholder="Degree (e.g. B.Tech)" onChange={handleChange} className="input-field" />
               <input type="text" name="specialization" placeholder="Specialization (e.g. Computer Science)" onChange={handleChange} className="input-field" />
               <input type="number" name="gradYear" placeholder="Graduation Year" min="1980" max="2030" onChange={handleChange} className="input-field" />
               
               <p style={{ marginTop: '16px', marginBottom: '8px' }}>Are you a Fresher or Experienced?</p>
               <div style={{ display: 'flex', gap: '16px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <input type="radio" name="type" value="fresher" checked={formData.type === 'fresher'} onChange={handleChange} /> Fresher
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <input type="radio" name="type" value="experienced" checked={formData.type === 'experienced'} onChange={handleChange} /> Experienced
                  </label>
               </div>
               
               <button className="button-primary" style={{ marginTop: '16px' }} onClick={nextStep}>Next step</button>
             </div>
           </div>
        )}

        {/* Step 3: Career Goals */}
        {step === 3 && (
           <div>
             <h2 style={{ marginBottom: '24px' }}>Your Goals</h2>
             <div style={{ display: 'grid', gap: '16px' }}>
               {formData.type === 'fresher' ? (
                 <>
                   <input type="text" name="aimingRole" placeholder="What role are you aiming for? (e.g. Frontend Dev)" onChange={handleChange} className="input-field" />
                   <input type="text" name="aimingCompany" placeholder="Target Company (Optional)" onChange={handleChange} className="input-field" />
                 </>
               ) : (
                 <>
                   <input type="text" name="currentDesignation" placeholder="Current Designation (e.g. SDE-1)" onChange={handleChange} className="input-field" />
                   <input type="text" name="aimingRole" placeholder="Role aiming for (e.g. Senior Frontend Dev)" onChange={handleChange} className="input-field" />
                 </>
               )}
               <button className="button-primary" style={{ marginTop: '16px' }} onClick={nextStep}>Generate My Dashboard</button>
             </div>
           </div>
        )}

        {/* Reusable Input Styling embedded via style tag for simplicity given restricted CSS structure earlier */}
        <style>{`
          .input-field {
            width: 100%;
            padding: 12px 16px;
            background: rgba(255, 255, 255, 0.05);
            border: 1px solid var(--glass-border);
            border-radius: 8px;
            color: white;
            font-family: inherit;
            outline: none;
            transition: 0.2s border;
          }
          .input-field:focus {
            border-color: var(--primary-accent);
          }
        `}</style>
      </div>
    </div>
  );
}
