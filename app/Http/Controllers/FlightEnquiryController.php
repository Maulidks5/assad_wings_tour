<?php

namespace App\Http\Controllers;

use App\Mail\NewWebsiteSubmission;
use App\Models\FlightEnquiry;
use App\Support\SendsSubmissionEmail;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class FlightEnquiryController extends Controller
{
    use SendsSubmissionEmail;

    public function create(Request $request): Response
    {
        return Inertia::render('Flights', [
            'cabins' => FlightEnquiry::CABINS,
            'today' => now('Africa/Dar_es_Salaam')->toDateString(),
            'submittedReference' => $request->session()->get('flightEnquiryReference'),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:190'],
            'phone' => ['nullable', 'string', 'min:7', 'max:40', 'regex:/^[0-9+()\-\s]+$/'],
            'origin' => ['required', 'string', 'max:100'],
            'destination' => ['required', 'string', 'max:100', 'different:origin'],
            'trip_type' => ['required', 'in:one_way,return'],
            'departure_date' => ['required', 'date_format:Y-m-d', 'after_or_equal:'.now('Africa/Dar_es_Salaam')->toDateString()],
            'return_date' => ['exclude_unless:trip_type,return', 'required', 'date_format:Y-m-d', 'after_or_equal:departure_date'],
            'adults' => ['required', 'integer', 'between:1,50'],
            'children' => ['required', 'integer', 'between:0,50'],
            'infants' => ['required', 'integer', 'min:0', 'lte:adults'],
            'cabin' => ['required', Rule::in(array_keys(FlightEnquiry::CABINS))],
            'notes' => ['nullable', 'string', 'max:1500'],
            'consent' => ['accepted'],
            'website' => ['nullable', 'max:0'],
        ]);
        if (Str::lower($data['origin']) === Str::lower($data['destination'])) {
            throw ValidationException::withMessages(['destination' => 'Choose a destination different from your departure city.']);
        }

        unset($data['consent'], $data['website']);
        $flight = FlightEnquiry::create($data + [
            'reference' => 'FLT-'.Str::upper(Str::random(16)),
        ]);

        $this->sendSubmissionEmail(new NewWebsiteSubmission(
            heading: 'New Flight Enquiry',
            reference: $flight->reference,
            details: [
                'Name' => $flight->name,
                'Email' => $flight->email,
                'Phone' => $flight->phone,
                'Route' => $flight->origin.' → '.$flight->destination,
                'Trip type' => $flight->trip_type === 'return' ? 'Return' : 'One way',
                'Departure' => $flight->departure_date->toDateString(),
                'Return' => $flight->return_date?->toDateString(),
                'Passengers' => "{$flight->adults} adult(s), {$flight->children} child(ren), {$flight->infants} infant(s)",
                'Cabin' => FlightEnquiry::CABINS[$flight->cabin],
                'Notes' => $flight->notes,
                'Admin page' => route('admin.flight-enquiries.show', $flight),
            ],
            replyToAddress: $flight->email,
            replyToName: $flight->name,
        ));

        return to_route('flights.create')->with('flightEnquiryReference', $flight->reference);
    }
}
