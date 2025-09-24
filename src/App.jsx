import React, { useState } from 'react';
import { User, Upload, DollarSign, Receipt, Share2, Plus, X, Check, Edit3 } from 'lucide-react';

const SplitBillApp = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [people, setPeople] = useState([]);
  const [receiptData, setReceiptData] = useState(null);
  const [billItems, setBillItems] = useState([]);
  const [splits, setSplits] = useState({});
  const [includeTax, setIncludeTax] = useState(false);
  const [processing, setProcessing] = useState(false);
  
  // Mock receipt analysis function (in real app, this would call AI service)
  const analyzeReceipt = (file) => {
    setProcessing(true);
    
    // Simulate AI processing time
    setTimeout(() => {
      const mockReceiptData = {
        restaurant: "Berghotel Grosse Scheidegg",
        date: "2007-07-30",
        items: [
          { name: "2xLatte Macchiato", price: 4.50, quantity: 2 },
          { name: "1xGlöki", price: 5.00, quantity: 1 },
          { name: "1xSchweinschnitzel", price: 22.00, quantity: 1 },
          { name: "1xChässpätzli", price: 18.50, quantity: 1 }
        ],
        subtotal: 50.00,
        serviceCharge: 0.00,
        tip: 0.00,
        total: 50.00
      };
      
      setReceiptData(mockReceiptData);
      setBillItems(mockReceiptData.items.map(item => ({
        ...item,
        assignedTo: []
      })));
      setProcessing(false);
      setCurrentStep(3);
    }, 2000);
  };

  // Step 1: Add People
  const AddPeopleStep = () => {
    const [newPersonName, setNewPersonName] = useState('');
    
    const addPerson = () => {
      if (newPersonName.trim() && !people.includes(newPersonName.trim())) {
        setPeople([...people, newPersonName.trim()]);
        setNewPersonName('');
      }
    };
    
    const removePerson = (personToRemove) => {
      setPeople(people.filter(person => person !== personToRemove));
    };
    
    return (
      <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-lg p-8">
        <div className="text-center mb-6">
          <User className="w-12 h-12 text-blue-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Add People</h2>
          <p className="text-gray-600">Who's splitting this bill?</p>
        </div>
        
        <div className="mb-6">
          <div className="flex gap-2 mb-4">
            <input
              type="text"
              value={newPersonName}
              onChange={(e) => setNewPersonName(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addPerson()}
              placeholder="Enter person's name"
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={addPerson}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>
          
          <div className="space-y-2">
            {people.map((person, index) => (
              <div key={index} className="flex items-center justify-between bg-gray-50 px-4 py-2 rounded-lg">
                <span className="font-medium">{person}</span>
                <button
                  onClick={() => removePerson(person)}
                  className="text-red-500 hover:text-red-700 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
        
        <button
          onClick={() => setCurrentStep(2)}
          disabled={people.length < 2}
          className="w-full py-3 bg-blue-500 text-white rounded-lg font-semibold hover:bg-blue-600 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
        >
          Continue ({people.length} people)
        </button>
      </div>
    );
  };

  // Step 2: Upload Receipt
  const UploadReceiptStep = () => {
    const handleFileUpload = (event) => {
      const file = event.target.files[0];
      if (file) {
        analyzeReceipt(file);
      }
    };
    
    if (processing) {
      return (
        <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-lg p-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Analyzing receipt...</h2>
            <p className="text-gray-600">Our AI is reading your receipt</p>
          </div>
        </div>
      );
    }
    
    return (
      <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-lg p-8">
        <div className="text-center mb-6">
          <Upload className="w-12 h-12 text-blue-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Upload Receipt</h2>
          <p className="text-gray-600">Take a photo or upload an image of your receipt</p>
        </div>
        
        <div className="mb-6">
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors">
            <input
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
              id="receipt-upload"
            />
            <label htmlFor="receipt-upload" className="cursor-pointer">
              <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-600">Click to upload or drag and drop</p>
              <p className="text-sm text-gray-400 mt-1">PNG, JPG, or PDF</p>
            </label>
          </div>
        </div>
        
        <button
          onClick={() => setCurrentStep(1)}
          className="w-full py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
        >
          Back
        </button>
      </div>
    );
  };

  // Step 3: Split Items
  const SplitItemsStep = () => {
    const togglePersonForItem = (itemIndex, person) => {
      const newBillItems = [...billItems];
      const item = newBillItems[itemIndex];
      
      if (item.assignedTo.includes(person)) {
        item.assignedTo = item.assignedTo.filter(p => p !== person);
      } else {
        item.assignedTo = [...item.assignedTo, person];
      }
      
      setBillItems(newBillItems);
    };
    
    const calculateSplits = () => {
      const newSplits = {};
      people.forEach(person => {
        newSplits[person] = 0;
      });
      
      billItems.forEach(item => {
        if (item.assignedTo.length > 0) {
          const splitAmount = item.price / item.assignedTo.length;
          item.assignedTo.forEach(person => {
            newSplits[person] += splitAmount;
          });
        }
      });
      
      setSplits(newSplits);
      setCurrentStep(4);
    };
    
    return (
      <div className="max-w-6xl mx-auto bg-white rounded-xl shadow-lg p-8">
        <div className="text-center mb-6">
          <Edit3 className="w-12 h-12 text-blue-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">{receiptData?.restaurant}</h2>
          <p className="text-gray-600">{receiptData?.date}</p>
        </div>
        
        <div className="space-y-4 mb-6">
          {billItems.map((item, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-4">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="font-semibold">{item.name}</h3>
                  <p className="text-lg font-bold text-blue-600">£{item.price.toFixed(2)}</p>
                </div>
                <button className="text-blue-500 hover:text-blue-700 transition-colors">
                  Split
                </button>
              </div>
              
              <div className="space-y-2">
                <p className="text-sm text-gray-600">Select users to split with:</p>
                <div className="flex flex-wrap gap-2">
                  {people.map(person => (
                    <label key={person} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={item.assignedTo.includes(person)}
                        onChange={() => togglePersonForItem(index, person)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm">{person}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
        
        <div className="flex gap-4">
          <button
            onClick={() => setCurrentStep(2)}
            className="flex-1 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
          >
            Back
          </button>
          <button
            onClick={calculateSplits}
            className="flex-1 py-3 bg-blue-500 text-white rounded-lg font-semibold hover:bg-blue-600 transition-colors"
          >
            Calculate Split
          </button>
        </div>
      </div>
    );
  };

  // Step 4: Review Split
  const ReviewSplitStep = () => {
    const subtotal = receiptData?.subtotal || 0;
    const taxAmount = subtotal * 0.1; // 10% tax
    const tipAmount = subtotal * 0.1; // 10% tip
    const totalWithExtras = subtotal + (includeTax ? taxAmount : 0);
    
    const recalculateWithTaxTip = () => {
      if (includeTax) {
        const newSplits = {};
        const totalPeople = people.length;
        const taxPerPerson = taxAmount / totalPeople;
        const tipPerPerson = tipAmount / totalPeople;
        
        people.forEach(person => {
          newSplits[person] = splits[person] + taxPerPerson + tipPerPerson;
        });
        
        setSplits(newSplits);
      }
    };
    
    React.useEffect(() => {
      recalculateWithTaxTip();
    }, [includeTax]);
    
    return (
      <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-lg p-8">
        <div className="text-center mb-6">
          <DollarSign className="w-12 h-12 text-blue-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Split Summary</h2>
          <p className="text-gray-600">{receiptData?.restaurant}</p>
        </div>
        
        <div className="space-y-4 mb-6">
          {people.map(person => (
            <div key={person} className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-semibold">
                  {person[0].toUpperCase()}
                </div>
                <span className="font-medium">{person}</span>
              </div>
              <span className="text-lg font-bold text-blue-600">
                £{splits[person]?.toFixed(2) || '0.00'}
              </span>
            </div>
          ))}
        </div>
        
        <div className="border-t border-gray-200 pt-4 mb-6">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={includeTax}
              onChange={(e) => setIncludeTax(e.target.checked)}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm">Include tax & tip (10% each)</span>
          </label>
        </div>
        
        <div className="bg-gray-50 p-4 rounded-lg mb-6">
          <div className="flex justify-between mb-2">
            <span>Subtotal:</span>
            <span>£{subtotal.toFixed(2)}</span>
          </div>
          {includeTax && (
            <>
              <div className="flex justify-between mb-2">
                <span>Tax:</span>
                <span>£{taxAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between mb-2">
                <span>Tip:</span>
                <span>£{tipAmount.toFixed(2)}</span>
              </div>
            </>
          )}
          <div className="flex justify-between font-bold text-lg border-t border-gray-200 pt-2">
            <span>Total:</span>
            <span>£{(includeTax ? totalWithExtras + tipAmount : totalWithExtras).toFixed(2)}</span>
          </div>
        </div>
        
        <div className="flex gap-4">
          <button
            onClick={() => setCurrentStep(3)}
            className="flex-1 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
          >
            Back
          </button>
          <button
            onClick={() => setCurrentStep(5)}
            className="flex-1 py-3 bg-green-500 text-white rounded-lg font-semibold hover:bg-green-600 transition-colors"
          >
            View Summary
          </button>
        </div>
      </div>
    );
  };

  // Step 5: Final Bill Summary
  const FinalSummaryStep = () => {
    const handleShare = () => {
      const shareText = `Bill split for ${receiptData?.restaurant}\n\n` +
        people.map(person => `${person}: £${splits[person]?.toFixed(2) || '0.00'}`).join('\n') +
        `\n\nTotal: £${Object.values(splits).reduce((sum, amount) => sum + (amount || 0), 0).toFixed(2)}`;
      
      if (navigator.share) {
        navigator.share({
          title: 'Bill Split Summary',
          text: shareText
        });
      } else {
        navigator.clipboard.writeText(shareText);
        alert('Bill summary copied to clipboard!');
      }
    };
    
    return (
      <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-lg p-8">
        <div className="text-center mb-6">
          <Receipt className="w-12 h-12 text-blue-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-blue-600 mb-2">{receiptData?.restaurant}</h2>
          <h3 className="text-xl font-bold text-gray-800 mb-4">Bill Summary</h3>
        </div>
        
        <div className="space-y-4 mb-6">
          {people.map(person => (
            <div key={person} className="border-b border-gray-100 pb-3">
              <div className="font-bold text-lg mb-2">{person}'s Receipt</div>
              <div className="space-y-1 text-sm">
                {billItems.filter(item => item.assignedTo.includes(person)).map((item, index) => (
                  <div key={index} className="flex justify-between">
                    <span>{item.name}</span>
                    <span>£{(item.price / item.assignedTo.length).toFixed(2)}</span>
                  </div>
                ))}
                <div className="flex justify-between text-xs text-gray-600">
                  <span>Service Charge:</span>
                  <span>£0.00</span>
                </div>
                {includeTax && (
                  <div className="flex justify-between text-xs text-gray-600">
                    <span>Tip (Split Equally):</span>
                    <span>£{(receiptData.subtotal * 0.1 / people.length).toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold border-t border-gray-200 pt-1">
                  <span>Total</span>
                  <span>£{splits[person]?.toFixed(2) || '0.00'}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        <div className="bg-gray-50 p-4 rounded-lg mb-6">
          <div className="flex justify-between mb-2">
            <span>Subtotal:</span>
            <span>£{receiptData?.subtotal.toFixed(2)}</span>
          </div>
          {includeTax && (
            <div className="flex justify-between mb-2">
              <span>Tip:</span>
              <span>£{(receiptData.subtotal * 0.1).toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between font-bold text-lg border-t border-gray-200 pt-2">
            <span>Total:</span>
            <span>£{Object.values(splits).reduce((sum, amount) => sum + (amount || 0), 0).toFixed(2)}</span>
          </div>
        </div>
        
        <div className="text-center text-sm text-gray-500 mb-6">
          spliti.co
        </div>
        
        <div className="flex gap-4">
          <button
            onClick={() => setCurrentStep(4)}
            className="flex-1 py-3 bg-gray-500 text-white rounded-lg font-semibold hover:bg-gray-600 transition-colors"
          >
            Back
          </button>
          <button
            onClick={handleShare}
            className="flex-1 py-3 bg-blue-500 text-white rounded-lg font-semibold hover:bg-blue-600 transition-colors flex items-center justify-center gap-2"
          >
            <Share2 className="w-4 h-4" />
            Share
          </button>
        </div>
      </div>
    );
  };

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 1:
        return <AddPeopleStep />;
      case 2:
        return <UploadReceiptStep />;
      case 3:
        return <SplitItemsStep />;
      case 4:
        return <ReviewSplitStep />;
      case 5:
        return <FinalSummaryStep />;
      default:
        return <AddPeopleStep />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-blue-600 mb-2">Spliti</h1>
        <div className="inline-block bg-yellow-200 text-yellow-800 px-2 py-1 rounded text-sm font-semibold mb-2">
          Beta
        </div>
        <p className="text-gray-600">Split bills effortlessly with AI</p>
      </div>

      {/* Progress Steps */}
      <div className="max-w-4xl mx-auto mb-8">
        <div className="flex justify-between items-center">
          {[1, 2, 3, 4, 5].map((step) => (
            <div key={step} className="flex flex-col items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                step <= currentStep 
                  ? 'bg-blue-500 text-white' 
                  : 'bg-gray-200 text-gray-400'
              }`}>
                {step < currentStep ? <Check className="w-4 h-4" /> : step}
              </div>
              {step < 5 && (
                <div className={`w-16 h-1 mt-2 ${
                  step < currentStep ? 'bg-blue-500' : 'bg-gray-200'
                }`} />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Current Step Content */}
      {renderCurrentStep()}
    </div>
  );
};

export default SplitBillApp;