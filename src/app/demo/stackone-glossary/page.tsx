import { StackOneGlossaryAssistant } from '@/components/glossary/StackOneGlossaryAssistant';

export default function StackOneGlossaryDemo() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto py-8">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            StackOne Sales Glossary Assistant
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Experience context-aware sales assistance with StackOne-specific terminology, 
            competitive intelligence, and technical objection handling. Choose between 
            Standard Agent and Jonny Sales personalities for different coaching styles.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Standard Agent Demo */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Standard Agent</h2>
            <p className="text-gray-600 mb-6">
              Professional, structured guidance focused on best practices and methodical approaches.
            </p>
            <StackOneGlossaryAssistant
              personalityType="standard"
              initialContext={{
                customerSize: 'enterprise',
                aiAgentUseCase: true,
                workdayCustomer: true
              }}
            />
          </div>

          {/* Jonny Sales Demo */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Jonny Sales</h2>
            <p className="text-gray-600 mb-6">
              Direct, experienced "old sales dog" with street-smart wisdom and fearless honesty.
            </p>
            <StackOneGlossaryAssistant
              personalityType="jonny_sales"
              initialContext={{
                customerSize: 'enterprise',
                competitorMentioned: 'Zapier',
                dealStage: 'technical-evaluation'
              }}
            />
          </div>
        </div>

        {/* Feature Highlights */}
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Key Features Demonstrated</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-blue-600">StackOne-Specific Content</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Workday integration terminology (SOAP, RaaS, ISU)</li>
                <li>• Unified API positioning and value props</li>
                <li>• Context-aware AI agent enablement</li>
                <li>• Enterprise integration complexity</li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-blue-600">Competitive Intelligence</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Zapier vs StackOne positioning</li>
                <li>• MuleSoft complexity comparison</li>
                <li>• Direct integration TCO analysis</li>
                <li>• Build vs buy decision frameworks</li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-blue-600">Technical Objection Handling</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Integration complexity responses</li>
                <li>• Security and compliance concerns</li>
                <li>• Cost and ROI justification</li>
                <li>• API rate limiting and error handling</li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-blue-600">Context Awareness</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Customer size-specific messaging</li>
                <li>• Deal stage appropriate guidance</li>
                <li>• Industry-specific use cases</li>
                <li>• AI agent use case positioning</li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-blue-600">Dual Personalities</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Standard Agent: Professional, structured</li>
                <li>• Jonny Sales: Direct, street-smart</li>
                <li>• Consistent knowledge, different delivery</li>
                <li>• Personality-specific mantras and style</li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-blue-600">Business Value Focus</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Time to market acceleration</li>
                <li>• Engineering velocity improvement</li>
                <li>• Total cost of ownership analysis</li>
                <li>• Developer experience emphasis</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Sample Interactions */}
        <div className="bg-white rounded-lg shadow-lg p-8 mt-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Try These Sample Interactions</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-3">Search Terms</h3>
              <ul className="space-y-2 text-sm">
                <li className="bg-gray-100 p-2 rounded">• "Unified API"</li>
                <li className="bg-gray-100 p-2 rounded">• "Workday Authentication"</li>
                <li className="bg-gray-100 p-2 rounded">• "Context-Aware Agent"</li>
                <li className="bg-gray-100 p-2 rounded">• "Build vs Buy Decision"</li>
                <li className="bg-gray-100 p-2 rounded">• "Integration Complexity"</li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-3">Sample Objections</h3>
              <ul className="space-y-2 text-sm">
                <li className="bg-gray-100 p-2 rounded">• "We can build this integration ourselves"</li>
                <li className="bg-gray-100 p-2 rounded">• "This seems too complex for our team"</li>
                <li className="bg-gray-100 p-2 rounded">• "We're concerned about security"</li>
                <li className="bg-gray-100 p-2 rounded">• "This is too expensive for our budget"</li>
                <li className="bg-gray-100 p-2 rounded">• "Zapier already handles our integrations"</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}